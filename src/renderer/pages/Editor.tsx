import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Loader2,
  Monitor,
  MonitorOff,
  Palette,
  Play,
  Users
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { validateQuiz } from '../../shared/validation'
import RoundEditor from '../components/editor/RoundEditor'
import QuestionEditor from '../components/editor/QuestionEditor'
import RoundList from '../components/editor/RoundList'
import SlidesPreviewList from '../components/editor/SlidesPreviewList'
import TeamsManager from '../components/editor/TeamsManager'
import ThemeSettings from '../components/editor/ThemeSettings'
import UndoSnackbar from '../components/editor/UndoSnackbar'
import ValidationPanel from '../components/editor/ValidationPanel'
import { useAutosave } from '../hooks/useAutosave'
import { useEditorStore, type SaveStatus } from '../store/editorStore'
import { useProjectorStore } from '../store/projectorStore'
import { useUiStore } from '../store/uiStore'

export default function Editor(): JSX.Element {
  const { activeQuizId, backToLibrary, openHost } = useUiStore()
  const {
    quiz,
    loading,
    loadError,
    saveStatus,
    saveError,
    selectedRoundId,
    selectedQuestionId,
    load,
    reset,
    setTitle
  } = useEditorStore()
  const [teamsOpen, setTeamsOpen] = useState(false)
  const [themeOpen, setThemeOpen] = useState(false)
  const [validationOpen, setValidationOpen] = useState(false)
  const projectorOpen = useProjectorStore((s) => s.isOpen)

  // Recomputed every render — cheap to do (linear scan over rounds), and
  // ensures the header pill reflects the latest quiz state without any
  // explicit subscription wiring.
  const validation = useMemo(
    () => (quiz ? validateQuiz(quiz) : { errors: [], warnings: [] }),
    [quiz]
  )

  const toggleProjector = async (): Promise<void> => {
    if (projectorOpen) {
      await window.api.projector.close()
    } else {
      await window.api.projector.open()
    }
  }

  useAutosave()

  useEffect(() => {
    if (activeQuizId) load(activeQuizId)
    return () => reset()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuizId])

  if (loading || !quiz) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4">
        {loadError ? (
          <>
            <div className="text-red-300">{loadError}</div>
            <button
              onClick={backToLibrary}
              className="rounded-lg bg-sand-400 px-4 py-2 text-sm font-medium text-neutral-900 hover:bg-sand-300"
            >
              ← В библиотеку
            </button>
          </>
        ) : (
          <div className="text-neutral-500">Загрузка…</div>
        )}
      </div>
    )
  }

  const selectedRound = quiz.rounds.find((r) => r.id === selectedRoundId) ?? null
  const selectedQuestion =
    selectedRound && selectedQuestionId
      ? selectedRound.questions.find((q) => q.id === selectedQuestionId) ?? null
      : null
  const selectedQuestionIndex = selectedQuestion
    ? selectedRound!.questions.findIndex((q) => q.id === selectedQuestion.id)
    : -1

  return (
    <div className="flex h-screen flex-col">
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-neutral-800 bg-neutral-900/60 px-6 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={backToLibrary}
            className="flex items-center gap-2 rounded-lg border border-neutral-700 px-3 py-1.5 text-sm text-neutral-200 transition hover:bg-neutral-800"
          >
            <ArrowLeft size={14} /> Библиотека
          </button>
          <input
            value={quiz.title}
            onChange={(e) => setTitle(e.target.value)}
            className="min-w-[200px] flex-1 truncate rounded-lg border border-transparent bg-transparent px-3 py-1.5 font-display text-2xl tracking-wide text-neutral-100 outline-none transition focus:border-neutral-700 focus:bg-neutral-900"
          />
        </div>
        <div className="flex items-center gap-3">
          <SaveStatusBadge status={saveStatus} error={saveError} />
          <ValidationButton
            errors={validation.errors.length}
            warnings={validation.warnings.length}
            onClick={() => setValidationOpen(true)}
          />
          <button
            onClick={toggleProjector}
            className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition ${
              projectorOpen
                ? 'border-emerald-700/60 bg-emerald-900/30 text-emerald-200 hover:bg-emerald-900/50'
                : 'border-neutral-700 text-neutral-300 hover:bg-neutral-800'
            }`}
            title={
              projectorOpen
                ? 'Закрыть окно проектора'
                : 'Открыть окно проектора (на втором мониторе, если доступен)'
            }
          >
            {projectorOpen ? <MonitorOff size={14} /> : <Monitor size={14} />}
            {projectorOpen ? 'Проектор открыт' : 'Открыть проектор'}
          </button>
          <button
            onClick={() => openHost(quiz.id)}
            className="flex items-center gap-2 rounded-lg bg-sand-400 px-4 py-1.5 text-sm font-medium text-neutral-900 transition hover:bg-sand-300"
          >
            <Play size={14} /> Запустить
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="flex w-[260px] shrink-0 flex-col border-r border-neutral-800 bg-neutral-950/50">
          <div className="flex-1 overflow-y-auto p-4">
            <RoundList rounds={quiz.rounds} />
          </div>
          <div className="flex gap-2 border-t border-neutral-800 p-3">
            <button
              onClick={() => setTeamsOpen(true)}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900/50 px-3 py-2 text-sm text-neutral-300 transition hover:border-neutral-700 hover:bg-neutral-900"
            >
              <Users size={14} /> Команды
              <span className="rounded bg-neutral-800 px-1.5 py-0.5 text-[10px] text-neutral-400">
                {quiz.teams.length}
              </span>
            </button>
            <button
              onClick={() => setThemeOpen(true)}
              className="flex items-center justify-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900/50 px-3 py-2 text-sm text-neutral-300 transition hover:border-neutral-700 hover:bg-neutral-900"
              title="Тема квиза"
            >
              <Palette size={14} />
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 overflow-y-auto p-8">
          {selectedQuestion && selectedRound && (
            <QuestionEditor
              round={selectedRound}
              question={selectedQuestion}
              index={selectedQuestionIndex}
              quizId={quiz.id}
            />
          )}
          {!selectedQuestion && selectedRound && <RoundEditor round={selectedRound} />}
          {!selectedQuestion && !selectedRound && (
            <div className="flex h-full items-center justify-center text-center">
              <div className="max-w-md text-neutral-500">
                <div className="font-display text-2xl text-neutral-400">
                  Выберите раунд или вопрос слева
                </div>
                <div className="mt-2 text-sm">
                  Здесь появится форма редактирования.
                </div>
              </div>
            </div>
          )}
        </main>

        <aside className="w-[320px] shrink-0 overflow-y-auto border-l border-neutral-800 bg-neutral-950/50 p-4">
          <SlidesPreviewList quiz={quiz} />
        </aside>
      </div>

      <TeamsManager open={teamsOpen} onClose={() => setTeamsOpen(false)} teams={quiz.teams} />
      <ThemeSettings open={themeOpen} onClose={() => setThemeOpen(false)} theme={quiz.theme} />
      <ValidationPanel
        open={validationOpen}
        onClose={() => setValidationOpen(false)}
        quiz={quiz}
        onJumpToTeams={() => setTeamsOpen(true)}
      />
      <UndoSnackbar />
    </div>
  )
}

function ValidationButton({
  errors,
  warnings,
  onClick
}: {
  errors: number
  warnings: number
  onClick: () => void
}): JSX.Element {
  if (errors === 0 && warnings === 0) {
    return (
      <button
        onClick={onClick}
        title="Проверка квиза — всё в порядке"
        className="flex items-center gap-1.5 rounded-lg border border-emerald-700/50 bg-emerald-900/20 px-3 py-1.5 text-xs text-emerald-200 transition hover:bg-emerald-900/30"
      >
        <CheckCircle2 size={12} /> Готов
      </button>
    )
  }
  if (errors > 0) {
    return (
      <button
        onClick={onClick}
        title="Проверка квиза"
        className="flex items-center gap-1.5 rounded-lg border border-red-700/60 bg-red-900/30 px-3 py-1.5 text-xs text-red-200 transition hover:bg-red-900/50"
      >
        <AlertCircle size={12} /> Ошибок: {errors}
        {warnings > 0 && <span className="opacity-70">· предупр. {warnings}</span>}
      </button>
    )
  }
  return (
    <button
      onClick={onClick}
      title="Проверка квиза"
      className="flex items-center gap-1.5 rounded-lg border border-amber-700/60 bg-amber-900/30 px-3 py-1.5 text-xs text-amber-200 transition hover:bg-amber-900/50"
    >
      <AlertTriangle size={12} /> Предупр.: {warnings}
    </button>
  )
}

function SaveStatusBadge({
  status,
  error
}: {
  status: SaveStatus
  error: string | null
}): JSX.Element {
  switch (status) {
    case 'idle':
      return <span className="text-xs text-neutral-500">Готово</span>
    case 'dirty':
      return <span className="text-xs text-neutral-400">Несохранённые изменения…</span>
    case 'saving':
      return (
        <span className="flex items-center gap-1.5 text-xs text-neutral-400">
          <Loader2 size={12} className="animate-spin" /> Сохраняем…
        </span>
      )
    case 'saved':
      return (
        <span className="flex items-center gap-1.5 text-xs text-emerald-400">
          <Check size={12} /> Сохранено
        </span>
      )
    case 'error':
      return (
        <span
          className="flex items-center gap-1.5 text-xs text-red-300"
          title={error ?? 'Ошибка сохранения'}
        >
          <AlertCircle size={12} /> Не удалось сохранить
        </span>
      )
  }
}
