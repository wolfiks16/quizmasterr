import { AlertCircle, ArrowLeft, Check, Loader2, Monitor, MonitorOff, Table } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Session } from '../../shared/session'
import ScoreSheet from '../components/host/ScoreSheet'
import SlidePlanColumn from '../components/host/SlidePlanColumn'
import SlideStage from '../components/host/SlideStage'
import TeamsPanel from '../components/host/TeamsPanel'
import ConfirmDialog from '../components/ConfirmDialog'
import { useHostHotkeys } from '../hooks/useHostHotkeys'
import { useHostQuestionAutoTimer } from '../hooks/useHostQuestionAutoTimer'
import { useHostTimerProjectorSync } from '../hooks/useHostTimerProjectorSync'
import { useHostTimerTick } from '../hooks/useHostTimerTick'
import { useProjectorAutoPush } from '../hooks/useProjectorAutoPush'
import { useSessionAutosave } from '../hooks/useSessionAutosave'
import { useHostStore, type SaveStatus } from '../store/hostStore'
import { useProjectorStore } from '../store/projectorStore'
import { useSettingsStore } from '../store/settingsStore'
import { useUiStore } from '../store/uiStore'

export default function Host(): JSX.Element {
  const { activeQuizId, backToLibrary } = useUiStore()
  const {
    quiz,
    slides,
    currentIndex,
    saveStatus,
    load,
    reset,
    goto,
    next,
    prev,
    openScoreSheet
  } = useHostStore()
  const projectorOpen = useProjectorStore((s) => s.isOpen)
  const settings = useSettingsStore((s) => s.settings)

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [pendingRestore, setPendingRestore] = useState<Session | null>(null)

  // Initial fetch: quiz + any saved session (restore offered via dialog
  // unless the user chose "auto-restore" in settings).
  useEffect(() => {
    if (!activeQuizId) return
    let cancelled = false
    setLoading(true)
    setLoadError(null)
    void (async (): Promise<void> => {
      try {
        const [loaded, session] = await Promise.all([
          window.api.quiz.load(activeQuizId),
          window.api.session.load(activeQuizId)
        ])
        if (cancelled) return
        if (!loaded) {
          setLoadError('Квиз не найден')
          setLoading(false)
          return
        }
        if (session && session.currentSlideIndex > 0 && !settings.autoRestoreSession) {
          // Load fresh first, then ask user whether to restore. Loading fresh
          // means cancelling the dialog leaves the host in a sane state.
          load(loaded, null)
          setPendingRestore(session)
        } else {
          load(loaded, session)
        }
        setLoading(false)
      } catch (err) {
        if (cancelled) return
        setLoadError((err as Error).message)
        setLoading(false)
      }
    })()
    return () => {
      cancelled = true
      reset()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuizId])

  // Auto-open projector on first entry if the setting is on. We only fire
  // once per Host mount — closing the projector manually after that
  // shouldn't reopen it on the next state change.
  const autoOpenedRef = useRef(false)
  useEffect(() => {
    if (autoOpenedRef.current) return
    if (loading || loadError) return
    if (!settings.autoOpenProjector) return
    if (projectorOpen) {
      autoOpenedRef.current = true
      return
    }
    autoOpenedRef.current = true
    void window.api.projector.open()
  }, [loading, loadError, settings.autoOpenProjector, projectorOpen])

  useSessionAutosave()
  useHostTimerTick()
  useProjectorAutoPush()
  useHostTimerProjectorSync()
  useHostQuestionAutoTimer()
  useHostHotkeys(quiz, slides[currentIndex] ?? null)

  const toggleProjector = async (): Promise<void> => {
    if (projectorOpen) await window.api.projector.close()
    else await window.api.projector.open()
  }

  const handleRestore = (): void => {
    if (!quiz || !pendingRestore) return
    load(quiz, pendingRestore)
    setPendingRestore(null)
  }

  const handleDiscardSession = async (): Promise<void> => {
    if (!quiz) return
    setPendingRestore(null)
    await window.api.session.delete(quiz.id).catch(() => {})
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-neutral-500">Загрузка…</div>
    )
  }

  if (loadError || !quiz) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4">
        <div className="text-red-300">{loadError ?? 'Не удалось открыть режим ведения'}</div>
        <button
          onClick={backToLibrary}
          className="rounded-lg bg-sand-400 px-4 py-2 text-sm font-medium text-neutral-900 hover:bg-sand-300"
        >
          ← В библиотеку
        </button>
      </div>
    )
  }

  const currentSlide = slides[currentIndex]

  return (
    <div className="flex h-screen flex-col">
      <header className="flex shrink-0 items-center justify-between border-b border-neutral-800 bg-neutral-900/60 px-6 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={backToLibrary}
            className="flex items-center gap-2 rounded-lg border border-neutral-700 px-3 py-1.5 text-sm text-neutral-200 transition hover:bg-neutral-800"
          >
            <ArrowLeft size={14} /> Библиотека
          </button>
          <div className="font-display text-xl tracking-wide text-neutral-100">{quiz.title}</div>
        </div>
        <div className="flex items-center gap-3">
          <SaveStatusBadge status={saveStatus} />
          <button
            onClick={openScoreSheet}
            disabled={!quiz}
            title="S · Открыть табло счёта"
            className="flex items-center gap-2 rounded-lg border border-neutral-700 px-3 py-1.5 text-sm text-neutral-200 transition hover:enabled:bg-neutral-800 disabled:opacity-40"
          >
            <Table size={14} /> Табло
            <kbd className="rounded bg-neutral-800 px-1 py-0.5 text-[10px] text-neutral-400">S</kbd>
          </button>
          <button
            onClick={toggleProjector}
            className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition ${
              projectorOpen
                ? 'border-emerald-700/60 bg-emerald-900/30 text-emerald-200 hover:bg-emerald-900/50'
                : 'border-neutral-700 text-neutral-300 hover:bg-neutral-800'
            }`}
          >
            {projectorOpen ? <MonitorOff size={14} /> : <Monitor size={14} />}
            {projectorOpen ? 'Проектор открыт' : 'Открыть проектор'}
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="w-[260px] shrink-0 border-r border-neutral-800 bg-neutral-950/50">
          <SlidePlanColumn
            quiz={quiz}
            slides={slides}
            currentIndex={currentIndex}
            onSelect={goto}
          />
        </aside>

        <main className="min-w-0 flex-1 overflow-y-auto">
          {currentSlide && (
            <SlideStage
              quiz={quiz}
              slide={currentSlide}
              currentIndex={currentIndex}
              totalSlides={slides.length}
              onPrev={prev}
              onNext={next}
            />
          )}
        </main>

        <aside className="w-[320px] shrink-0 border-l border-neutral-800 bg-neutral-950/50">
          <TeamsPanel quiz={quiz} />
        </aside>
      </div>

      <ScoreSheet quiz={quiz} />

      <ConfirmDialog
        open={pendingRestore !== null}
        title="Восстановить сессию?"
        message={
          pendingRestore && (
            <span>
              Найдена незавершённая сессия от{' '}
              {new Date(pendingRestore.updatedAt).toLocaleString('ru-RU')}, остановилась на слайде{' '}
              {pendingRestore.currentSlideIndex + 1}. Продолжить с того же места?
            </span>
          )
        }
        confirmLabel="Восстановить"
        cancelLabel="Начать заново"
        onConfirm={handleRestore}
        onCancel={handleDiscardSession}
      />
    </div>
  )
}

function SaveStatusBadge({ status }: { status: SaveStatus }): JSX.Element {
  switch (status) {
    case 'idle':
    case 'saved':
      return (
        <span className="flex items-center gap-1.5 text-xs text-emerald-400">
          <Check size={12} /> Сессия сохранена
        </span>
      )
    case 'dirty':
      return <span className="text-xs text-neutral-400">Изменения…</span>
    case 'saving':
      return (
        <span className="flex items-center gap-1.5 text-xs text-neutral-400">
          <Loader2 size={12} className="animate-spin" /> Сохраняем сессию…
        </span>
      )
    case 'error':
      return (
        <span className="flex items-center gap-1.5 text-xs text-red-300">
          <AlertCircle size={12} /> Сессия не сохранилась
        </span>
      )
  }
}
