import { create } from 'zustand'
import { createEmptyRound, newId } from '../../shared/quiz'
import type {
  ABCDQuestion,
  Question,
  QuestionType,
  Quiz,
  Round,
  Team,
  Theme
} from '../../shared/types'

type SaveStatus = 'idle' | 'dirty' | 'saving' | 'saved' | 'error'

/**
 * Last destructive action — populated by deleteRound / deleteQuestion /
 * deleteTeam so a UI snackbar can offer "Отменить" within a few seconds.
 * Each variant carries the removed entity and its original index so
 * restoration drops it back exactly where it was.
 */
export type UndoEntry =
  | { kind: 'round'; round: Round; index: number; label: string }
  | {
      kind: 'question'
      roundId: string
      question: Question
      index: number
      label: string
    }
  | { kind: 'team'; team: Team; index: number; label: string }

interface EditorState {
  quiz: Quiz | null
  loading: boolean
  loadError: string | null
  saveStatus: SaveStatus
  saveError: string | null
  selectedRoundId: string | null
  selectedQuestionId: string | null
  pendingUndo: UndoEntry | null

  load: (id: string) => Promise<void>
  reset: () => void

  setTitle: (title: string) => void
  setDescription: (description: string) => void

  addRound: () => void
  deleteRound: (roundId: string) => void
  reorderRounds: (fromIndex: number, toIndex: number) => void
  updateRound: (roundId: string, patch: Partial<Round>) => void

  addQuestion: (roundId: string, type: QuestionType) => void
  deleteQuestion: (roundId: string, questionId: string) => void
  moveQuestion: (roundId: string, questionId: string, direction: -1 | 1) => void
  reorderQuestions: (roundId: string, fromIndex: number, toIndex: number) => void
  updateQuestion: (roundId: string, questionId: string, patch: Partial<Question>) => void
  changeQuestionType: (roundId: string, questionId: string, type: QuestionType) => void

  selectRound: (roundId: string | null) => void
  selectQuestion: (roundId: string, questionId: string) => void

  addTeam: (name: string, color?: string) => void
  addTeamsBulk: (names: string[]) => void
  renameTeam: (teamId: string, name: string) => void
  setTeamColor: (teamId: string, color: string) => void
  deleteTeam: (teamId: string) => void

  updateTheme: (patch: Partial<Theme>) => void
  applyTheme: (theme: Theme) => void

  /** Restore whatever was most recently deleted (no-op if nothing pending). */
  undoLastDelete: () => void
  /** Drop the pending undo (called by the snackbar when the timeout expires). */
  dismissUndo: () => void

  /** Called by the autosave effect after a successful write. */
  markSaved: () => void
  markSaving: () => void
  markSaveError: (message: string) => void
}

const TEAM_PALETTE = [
  '#f97316',
  '#facc15',
  '#22c55e',
  '#06b6d4',
  '#6366f1',
  '#ec4899',
  '#ef4444',
  '#a855f7'
]

function pickTeamColor(existing: Team[]): string {
  for (const color of TEAM_PALETTE) {
    if (!existing.some((t) => t.color === color)) return color
  }
  return TEAM_PALETTE[existing.length % TEAM_PALETTE.length]!
}

function mutateQuiz(state: EditorState, mutator: (quiz: Quiz) => Quiz): Partial<EditorState> {
  if (!state.quiz) return {}
  return {
    quiz: { ...mutator(state.quiz), updatedAt: new Date().toISOString() },
    saveStatus: 'dirty',
    saveError: null
  }
}

function mutateRound(quiz: Quiz, roundId: string, mutator: (round: Round) => Round): Quiz {
  return {
    ...quiz,
    rounds: quiz.rounds.map((r) => (r.id === roundId ? mutator(r) : r))
  }
}

function buildQuestion(type: QuestionType, defaultPoints: number): Question {
  const base = { id: newId(), text: '', points: defaultPoints }
  switch (type) {
    case 'abcd':
      return { ...base, type: 'abcd', options: ['', '', '', ''], correctIndex: 0 }
    case 'open':
      return { ...base, type: 'open', correctAnswer: '' }
    case 'media':
      return { ...base, type: 'media', correctAnswer: '' }
    case 'placeholder':
      return { ...base, type: 'placeholder', instruction: '' }
  }
}

function convertQuestion(existing: Question, target: QuestionType): Question {
  if (existing.type === target) return existing
  const base = { id: existing.id, text: existing.text, points: existing.points }
  const extras: Pick<Question, 'fact' | 'hint'> = {}
  if (existing.fact !== undefined) extras.fact = existing.fact
  if (existing.hint !== undefined) extras.hint = existing.hint

  switch (target) {
    case 'abcd':
      return { ...base, ...extras, type: 'abcd', options: ['', '', '', ''], correctIndex: 0 }
    case 'open': {
      const carry =
        existing.type === 'media' && existing.correctAnswer ? existing.correctAnswer : ''
      return { ...base, ...extras, type: 'open', correctAnswer: carry }
    }
    case 'media': {
      const carry =
        existing.type === 'open' && existing.correctAnswer ? existing.correctAnswer : ''
      return { ...base, ...extras, type: 'media', correctAnswer: carry }
    }
    case 'placeholder':
      return { ...base, ...extras, type: 'placeholder', instruction: '' }
  }
}

export const useEditorStore = create<EditorState>((set, get) => ({
  quiz: null,
  loading: false,
  loadError: null,
  saveStatus: 'idle',
  saveError: null,
  selectedRoundId: null,
  selectedQuestionId: null,
  pendingUndo: null,

  load: async (id) => {
    set({ loading: true, loadError: null, quiz: null, saveStatus: 'idle' })
    try {
      const loaded = await window.api.quiz.load(id)
      if (!loaded) {
        set({ loading: false, loadError: 'Квиз не найден на диске' })
        return
      }
      set({
        quiz: loaded,
        loading: false,
        selectedRoundId: loaded.rounds[0]?.id ?? null,
        selectedQuestionId: null
      })
    } catch (err) {
      set({ loading: false, loadError: (err as Error).message })
    }
  },

  reset: () =>
    set({
      quiz: null,
      loading: false,
      loadError: null,
      saveStatus: 'idle',
      saveError: null,
      selectedRoundId: null,
      selectedQuestionId: null,
      pendingUndo: null
    }),

  setTitle: (title) =>
    set((state) => mutateQuiz(state, (q) => ({ ...q, title: title || 'Без названия' }))),

  setDescription: (description) =>
    set((state) =>
      mutateQuiz(state, (q) => ({
        ...q,
        description: description.length > 0 ? description : undefined
      }))
    ),

  addRound: () =>
    set((state) =>
      mutateQuiz(state, (q) => {
        const round = createEmptyRound(q.rounds.length + 1)
        return { ...q, rounds: [...q.rounds, round] }
      })
    ),

  deleteRound: (roundId) =>
    set((state) => {
      if (!state.quiz) return state
      const index = state.quiz.rounds.findIndex((r) => r.id === roundId)
      if (index < 0) return state
      const removed = state.quiz.rounds[index]!
      const next = mutateQuiz(state, (q) => ({
        ...q,
        rounds: q.rounds.filter((r) => r.id !== roundId).map((r, i) => ({ ...r, num: i + 1 }))
      }))
      const wasSelected = state.selectedRoundId === roundId
      return {
        ...next,
        selectedRoundId: wasSelected ? null : state.selectedRoundId,
        selectedQuestionId: wasSelected ? null : state.selectedQuestionId,
        pendingUndo: {
          kind: 'round',
          round: removed,
          index,
          label: `Раунд «${removed.title || `Раунд ${removed.num}`}»`
        }
      }
    }),

  reorderRounds: (fromIndex, toIndex) =>
    set((state) =>
      mutateQuiz(state, (q) => {
        const reordered = [...q.rounds]
        const [item] = reordered.splice(fromIndex, 1)
        if (!item) return q
        reordered.splice(toIndex, 0, item)
        return { ...q, rounds: reordered.map((r, i) => ({ ...r, num: i + 1 })) }
      })
    ),

  updateRound: (roundId, patch) =>
    set((state) => mutateQuiz(state, (q) => mutateRound(q, roundId, (r) => ({ ...r, ...patch })))),

  addQuestion: (roundId, type) =>
    set((state) =>
      mutateQuiz(state, (q) =>
        mutateRound(q, roundId, (r) => ({
          ...r,
          questions: [...r.questions, buildQuestion(type, r.pointsPerQuestion)]
        }))
      )
    ),

  deleteQuestion: (roundId, questionId) =>
    set((state) => {
      if (!state.quiz) return state
      const round = state.quiz.rounds.find((r) => r.id === roundId)
      if (!round) return state
      const index = round.questions.findIndex((qq) => qq.id === questionId)
      if (index < 0) return state
      const removed = round.questions[index]!
      const next = mutateQuiz(state, (q) =>
        mutateRound(q, roundId, (r) => ({
          ...r,
          questions: r.questions.filter((qq) => qq.id !== questionId)
        }))
      )
      const shortText = removed.text.trim().slice(0, 40) || 'без текста'
      return {
        ...next,
        selectedQuestionId:
          state.selectedQuestionId === questionId ? null : state.selectedQuestionId,
        pendingUndo: {
          kind: 'question',
          roundId,
          question: removed,
          index,
          label: `Вопрос «${shortText}»`
        }
      }
    }),

  moveQuestion: (roundId, questionId, direction) =>
    set((state) =>
      mutateQuiz(state, (q) =>
        mutateRound(q, roundId, (r) => {
          const idx = r.questions.findIndex((qq) => qq.id === questionId)
          if (idx < 0) return r
          const target = idx + direction
          if (target < 0 || target >= r.questions.length) return r
          const next = [...r.questions]
          const [moved] = next.splice(idx, 1)
          if (!moved) return r
          next.splice(target, 0, moved)
          return { ...r, questions: next }
        })
      )
    ),

  reorderQuestions: (roundId, fromIndex, toIndex) =>
    set((state) =>
      mutateQuiz(state, (q) =>
        mutateRound(q, roundId, (r) => {
          if (
            fromIndex === toIndex ||
            fromIndex < 0 ||
            toIndex < 0 ||
            fromIndex >= r.questions.length ||
            toIndex >= r.questions.length
          ) {
            return r
          }
          const next = [...r.questions]
          const [moved] = next.splice(fromIndex, 1)
          if (!moved) return r
          next.splice(toIndex, 0, moved)
          return { ...r, questions: next }
        })
      )
    ),

  updateQuestion: (roundId, questionId, patch) =>
    set((state) =>
      mutateQuiz(state, (q) =>
        mutateRound(q, roundId, (r) => ({
          ...r,
          questions: r.questions.map((qq) =>
            qq.id === questionId ? ({ ...qq, ...patch } as Question) : qq
          )
        }))
      )
    ),

  changeQuestionType: (roundId, questionId, type) =>
    set((state) =>
      mutateQuiz(state, (q) =>
        mutateRound(q, roundId, (r) => ({
          ...r,
          questions: r.questions.map((qq) =>
            qq.id === questionId ? convertQuestion(qq, type) : qq
          )
        }))
      )
    ),

  selectRound: (roundId) => set({ selectedRoundId: roundId, selectedQuestionId: null }),
  selectQuestion: (roundId, questionId) =>
    set({ selectedRoundId: roundId, selectedQuestionId: questionId }),

  addTeam: (name, color) =>
    set((state) =>
      mutateQuiz(state, (q) => {
        const trimmed = name.trim()
        if (!trimmed) return q
        const team: Team = {
          id: newId(),
          name: trimmed,
          color: color ?? pickTeamColor(q.teams),
          scores: {}
        }
        return { ...q, teams: [...q.teams, team] }
      })
    ),

  addTeamsBulk: (names) =>
    set((state) =>
      mutateQuiz(state, (q) => {
        let teams = [...q.teams]
        for (const raw of names) {
          const trimmed = raw.trim()
          if (!trimmed) continue
          teams.push({
            id: newId(),
            name: trimmed,
            color: pickTeamColor(teams),
            scores: {}
          })
        }
        return { ...q, teams }
      })
    ),

  renameTeam: (teamId, name) =>
    set((state) =>
      mutateQuiz(state, (q) => ({
        ...q,
        teams: q.teams.map((t) => (t.id === teamId ? { ...t, name: name.trim() || t.name } : t))
      }))
    ),

  setTeamColor: (teamId, color) =>
    set((state) =>
      mutateQuiz(state, (q) => ({
        ...q,
        teams: q.teams.map((t) => (t.id === teamId ? { ...t, color } : t))
      }))
    ),

  deleteTeam: (teamId) =>
    set((state) => {
      if (!state.quiz) return state
      const index = state.quiz.teams.findIndex((t) => t.id === teamId)
      if (index < 0) return state
      const removed = state.quiz.teams[index]!
      const next = mutateQuiz(state, (q) => ({
        ...q,
        teams: q.teams.filter((t) => t.id !== teamId)
      }))
      return {
        ...next,
        pendingUndo: {
          kind: 'team',
          team: removed,
          index,
          label: `Команда «${removed.name || 'без названия'}»`
        }
      }
    }),

  updateTheme: (patch) =>
    set((state) => mutateQuiz(state, (q) => ({ ...q, theme: { ...q.theme, ...patch } }))),

  applyTheme: (theme) => set((state) => mutateQuiz(state, (q) => ({ ...q, theme }))),

  undoLastDelete: () =>
    set((state) => {
      const undo = state.pendingUndo
      if (!undo || !state.quiz) return state
      switch (undo.kind) {
        case 'round': {
          const next = mutateQuiz(state, (q) => {
            const rounds = [...q.rounds]
            rounds.splice(undo.index, 0, undo.round)
            return { ...q, rounds: rounds.map((r, i) => ({ ...r, num: i + 1 })) }
          })
          return { ...next, pendingUndo: null }
        }
        case 'question': {
          const next = mutateQuiz(state, (q) =>
            mutateRound(q, undo.roundId, (r) => {
              const questions = [...r.questions]
              questions.splice(undo.index, 0, undo.question)
              return { ...r, questions }
            })
          )
          return { ...next, pendingUndo: null }
        }
        case 'team': {
          const next = mutateQuiz(state, (q) => {
            const teams = [...q.teams]
            teams.splice(undo.index, 0, undo.team)
            return { ...q, teams }
          })
          return { ...next, pendingUndo: null }
        }
      }
    }),

  dismissUndo: () => set({ pendingUndo: null }),

  markSaved: () => {
    if (get().saveStatus === 'saving') {
      set({ saveStatus: 'saved', saveError: null })
    }
  },
  markSaving: () => set({ saveStatus: 'saving' }),
  markSaveError: (message) => set({ saveStatus: 'error', saveError: message })
}))

export type { SaveStatus }

/** Type guard — narrows Question to ABCDQuestion for the editor form. */
export function isABCD(q: Question): q is ABCDQuestion {
  return q.type === 'abcd'
}
