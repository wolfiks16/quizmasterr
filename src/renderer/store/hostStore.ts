import { create } from 'zustand'
import { emptyTimer, type Session, type SessionTimer } from '../../shared/session'
import { expandQuizToSlides, type Slide } from '../../shared/slides'
import type { Question, Quiz, Team } from '../../shared/types'

type SaveStatus = 'idle' | 'dirty' | 'saving' | 'saved' | 'error'

interface HostState {
  quiz: Quiz | null
  slides: Slide[]
  currentIndex: number
  /** teamId → questionId → points awarded. Mirrored from Team.scores. */
  scores: Record<string, Record<string, number>>
  timer: SessionTimer
  startedAt: string
  saveStatus: SaveStatus
  loadError: string | null
  /** Modal score-sheet visibility (UI-only — not persisted to session). */
  scoreSheetOpen: boolean
  /**
   * Current page index for the leaderboard projector slide. Each push from
   * L / "Лидерборд" sends this page and then advances it (mod total pages)
   * so successive presses cycle through all teams.
   */
  leaderboardPage: number

  load: (quiz: Quiz, restore?: Session | null) => void
  reset: () => void

  goto: (index: number) => void
  next: () => void
  prev: () => void

  // Timer controls
  setTimerTotal: (seconds: number) => void
  toggleTimer: () => void
  /** Idempotent — starts the timer if not already running. No-op if total === 0. */
  startTimer: () => void
  resetTimer: () => void
  /** Called by an interval hook each second while running. */
  tickTimer: () => void

  // Scoring
  awardPoints: (teamId: string, questionId: string, points: number) => void
  /** Toggle the per-question score between 0 and `points`. */
  toggleCorrect: (teamId: string, questionId: string, points: number) => void

  /**
   * Patch a question in the loaded quiz without leaving Host mode (typo
   * fix, swap correct answer, etc.). Mutates the in-memory quiz, rebuilds
   * the slide list, and writes the new quiz.json to disk via the IPC API.
   * The session itself is untouched — slide indices remain stable because
   * the slide ordering hasn't changed, only content.
   */
  patchQuestion: (roundId: string, questionId: string, patch: Partial<Question>) => void

  // Score sheet modal
  openScoreSheet: () => void
  closeScoreSheet: () => void
  toggleScoreSheet: () => void

  /** Set the leaderboard page index (used by projector-push helpers). */
  setLeaderboardPage: (page: number) => void

  // Save status (driven by the autosave hook)
  markDirty: () => void
  markSaving: () => void
  markSaved: () => void
  markSaveError: () => void
}

function rebuildScoresFromQuiz(teams: Team[]): Record<string, Record<string, number>> {
  const result: Record<string, Record<string, number>> = {}
  for (const team of teams) {
    result[team.id] = { ...team.scores }
  }
  return result
}

export const useHostStore = create<HostState>((set, get) => ({
  quiz: null,
  slides: [],
  currentIndex: 0,
  scores: {},
  timer: emptyTimer(),
  startedAt: new Date().toISOString(),
  saveStatus: 'idle',
  loadError: null,
  scoreSheetOpen: false,
  leaderboardPage: 0,

  load: (quiz, restore) => {
    const slides = expandQuizToSlides(quiz)
    if (restore && restore.quizId === quiz.id) {
      const idx = Math.min(Math.max(0, restore.currentSlideIndex), Math.max(0, slides.length - 1))
      set({
        quiz,
        slides,
        currentIndex: idx,
        scores: { ...rebuildScoresFromQuiz(quiz.teams), ...restore.scores },
        timer: { ...restore.timer, running: false },
        startedAt: restore.startedAt,
        saveStatus: 'idle',
        loadError: null,
        leaderboardPage: 0
      })
    } else {
      set({
        quiz,
        slides,
        currentIndex: 0,
        scores: rebuildScoresFromQuiz(quiz.teams),
        timer: emptyTimer(),
        startedAt: new Date().toISOString(),
        saveStatus: 'idle',
        loadError: null,
        leaderboardPage: 0
      })
    }
  },

  reset: () =>
    set({
      quiz: null,
      slides: [],
      currentIndex: 0,
      scores: {},
      timer: emptyTimer(),
      saveStatus: 'idle',
      loadError: null,
      scoreSheetOpen: false,
      leaderboardPage: 0
    }),

  goto: (index) => {
    const { slides } = get()
    if (slides.length === 0) return
    const clamped = Math.max(0, Math.min(index, slides.length - 1))
    set({ currentIndex: clamped, saveStatus: 'dirty' })
  },

  next: () => get().goto(get().currentIndex + 1),
  prev: () => get().goto(get().currentIndex - 1),

  setTimerTotal: (seconds) =>
    set({
      timer: { total: seconds, remaining: seconds, running: false },
      saveStatus: 'dirty'
    }),

  toggleTimer: () =>
    set((state) => {
      if (state.timer.total === 0) return state
      // If reached zero, pressing toggle restarts from total
      const remaining = state.timer.remaining > 0 ? state.timer.remaining : state.timer.total
      return {
        timer: { ...state.timer, remaining, running: !state.timer.running },
        saveStatus: 'dirty'
      }
    }),

  startTimer: () =>
    set((state) => {
      if (state.timer.total === 0) return state
      if (state.timer.running) return state
      const remaining = state.timer.remaining > 0 ? state.timer.remaining : state.timer.total
      return {
        timer: { ...state.timer, remaining, running: true },
        saveStatus: 'dirty'
      }
    }),

  resetTimer: () =>
    set((state) => ({
      timer: { ...state.timer, remaining: state.timer.total, running: false },
      saveStatus: 'dirty'
    })),

  tickTimer: () =>
    set((state) => {
      if (!state.timer.running) return state
      const remaining = state.timer.remaining - 1
      if (remaining <= 0) {
        return {
          timer: { ...state.timer, remaining: 0, running: false },
          saveStatus: 'dirty'
        }
      }
      return { timer: { ...state.timer, remaining }, saveStatus: 'dirty' }
    }),

  awardPoints: (teamId, questionId, points) =>
    set((state) => {
      const teamScores = { ...(state.scores[teamId] ?? {}) }
      if (points === 0) delete teamScores[questionId]
      else teamScores[questionId] = points
      return {
        scores: { ...state.scores, [teamId]: teamScores },
        saveStatus: 'dirty'
      }
    }),

  toggleCorrect: (teamId, questionId, points) =>
    set((state) => {
      const current = state.scores[teamId]?.[questionId] ?? 0
      const teamScores = { ...(state.scores[teamId] ?? {}) }
      if (current > 0) delete teamScores[questionId]
      else teamScores[questionId] = points
      return {
        scores: { ...state.scores, [teamId]: teamScores },
        saveStatus: 'dirty'
      }
    }),

  patchQuestion: (roundId, questionId, patch) =>
    set((state) => {
      if (!state.quiz) return state
      const updatedQuiz: Quiz = {
        ...state.quiz,
        rounds: state.quiz.rounds.map((r) =>
          r.id !== roundId
            ? r
            : {
                ...r,
                questions: r.questions.map((q) =>
                  q.id !== questionId ? q : ({ ...q, ...patch } as Question)
                )
              }
        ),
        updatedAt: new Date().toISOString()
      }
      // Slide list is regenerated so any text shown on stage (and via
      // useProjectorAutoPush) picks up the change immediately.
      const slides = expandQuizToSlides(updatedQuiz)
      // Best-effort persist — failures only log; the in-memory change still
      // takes effect for the rest of the session and the editor's own save
      // will sync next time the user enters it.
      void window.api.quiz.save(updatedQuiz).catch((err) => {
        console.warn('[host] patchQuestion save failed:', err)
      })
      return { quiz: updatedQuiz, slides }
    }),

  openScoreSheet: () => set({ scoreSheetOpen: true }),
  closeScoreSheet: () => set({ scoreSheetOpen: false }),
  toggleScoreSheet: () => set((state) => ({ scoreSheetOpen: !state.scoreSheetOpen })),

  setLeaderboardPage: (page) => set({ leaderboardPage: page }),

  markDirty: () => set({ saveStatus: 'dirty' }),
  markSaving: () => set({ saveStatus: 'saving' }),
  markSaved: () => {
    if (get().saveStatus === 'saving') set({ saveStatus: 'saved' })
  },
  markSaveError: () => set({ saveStatus: 'error' })
}))

/** Compute total score for a team from current host state. */
export function teamTotal(scores: Record<string, Record<string, number>>, teamId: string): number {
  const team = scores[teamId]
  if (!team) return 0
  return Object.values(team).reduce((sum, v) => sum + v, 0)
}

export type { SaveStatus }
