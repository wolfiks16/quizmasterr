import { Check, ChevronLeft, ChevronRight, Download, Flag, RotateCcw, Trophy, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { LEADERBOARD_PAGE_SIZE } from '../../../shared/slides'
import type { Quiz, Round } from '../../../shared/types'
import {
  pushFinal,
  pushLeaderboardCycling,
  pushRoundResults as pushRoundResultsHelper
} from '../../lib/projectorPush'
import { useHostStore } from '../../store/hostStore'
import { useProjectorStore } from '../../store/projectorStore'

interface ScoreSheetProps {
  quiz: Quiz
}

/**
 * Modal score sheet — the primary way the host enters per-team round scores.
 *
 * Layout: rounds picker → matrix (teams × questions, last two columns are
 * round subtotal + grand total) → projector push buttons.
 *
 * Clicking a cell flips the team's score for that question between 0 and
 * `question.points`. Same data path as the (now-retired) per-slide quick
 * scoring — host can switch slides freely while the sheet is open.
 */
export default function ScoreSheet({ quiz }: ScoreSheetProps): JSX.Element | null {
  const open = useHostStore((s) => s.scoreSheetOpen)
  const closeSheet = useHostStore((s) => s.closeScoreSheet)
  const scores = useHostStore((s) => s.scores)
  const toggleCorrect = useHostStore((s) => s.toggleCorrect)
  const awardPoints = useHostStore((s) => s.awardPoints)
  const leaderboardPage = useHostStore((s) => s.leaderboardPage)
  const setLeaderboardPage = useHostStore((s) => s.setLeaderboardPage)
  const projectorOpen = useProjectorStore((s) => s.isOpen)

  const [activeRoundIdx, setActiveRoundIdx] = useState(0)
  const [exportBusy, setExportBusy] = useState(false)
  const [exportNotice, setExportNotice] = useState<string | null>(null)
  const [exportError, setExportError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeSheet()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, closeSheet])

  if (!open) return null

  const rounds = quiz.rounds
  const round = rounds[Math.min(activeRoundIdx, Math.max(0, rounds.length - 1))]

  const onPushRoundResults = (): void => {
    if (!round || !projectorOpen) return
    pushRoundResultsHelper(quiz, round, scores)
  }

  const onPushLeaderboard = (): void => {
    if (!projectorOpen) return
    pushLeaderboardCycling(quiz, scores)
  }

  const onPushFinal = (): void => {
    if (!projectorOpen) return
    pushFinal(quiz, scores)
  }

  const exportXlsx = async (): Promise<void> => {
    setExportBusy(true)
    setExportError(null)
    setExportNotice(null)
    try {
      const r = await window.api.results.exportXlsx(quiz, scores)
      if (r) setExportNotice(`Сохранено: ${r.path} (${formatBytes(r.bytes)})`)
    } catch (err) {
      setExportError(`Не удалось выгрузить: ${(err as Error).message}`)
    } finally {
      setExportBusy(false)
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeSheet()
      }}
    >
      <div
        className="relative flex max-h-[92vh] w-[min(1200px,96vw)] flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 shadow-2xl"
        role="dialog"
        aria-modal="true"
      >
        <header className="flex shrink-0 items-center justify-between border-b border-neutral-800 px-6 py-4">
          <div>
            <div className="font-display text-2xl tracking-wide text-neutral-100">
              Табло счёта
            </div>
            <div className="mt-0.5 text-xs text-neutral-500">
              Кликните по ячейке, чтобы отметить правильный ответ команды.
            </div>
          </div>
          <button
            onClick={closeSheet}
            className="rounded-md p-1 text-neutral-400 transition hover:bg-neutral-800 hover:text-neutral-100"
            aria-label="Закрыть"
            title="Esc · Закрыть"
          >
            <X size={18} />
          </button>
        </header>

        <RoundsPicker
          rounds={rounds}
          activeIdx={Math.min(activeRoundIdx, Math.max(0, rounds.length - 1))}
          onPick={setActiveRoundIdx}
        />

        <div className="min-h-0 flex-1 overflow-auto px-6 py-5">
          {quiz.teams.length === 0 ? (
            <EmptyState message="Команды не добавлены. Откройте редактор → «👥 Команды»." />
          ) : !round ? (
            <EmptyState message="В квизе пока нет раундов." />
          ) : round.questions.length === 0 ? (
            <EmptyState
              message={`В раунде «${round.title || `Раунд ${round.num}`}» нет вопросов.`}
            />
          ) : (
            <ScoreMatrix
              quiz={quiz}
              round={round}
              scores={scores}
              onToggle={(teamId, questionId, points) => toggleCorrect(teamId, questionId, points)}
              onSet={(teamId, questionId, points) => awardPoints(teamId, questionId, points)}
            />
          )}
        </div>

        {(exportNotice || exportError) && (
          <div
            className={`shrink-0 border-t px-6 py-2 text-xs ${
              exportError
                ? 'border-red-800/40 bg-red-900/20 text-red-200'
                : 'border-emerald-800/40 bg-emerald-900/15 text-emerald-200'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="break-all">{exportError ?? exportNotice}</span>
              <button
                onClick={() => {
                  setExportError(null)
                  setExportNotice(null)
                }}
                className="shrink-0 opacity-70 hover:opacity-100"
                aria-label="Скрыть"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-neutral-800 px-6 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={exportXlsx}
              disabled={exportBusy || quiz.teams.length === 0}
              title="Выгрузить итоговую таблицу в .xlsx"
              className="flex items-center gap-1.5 rounded-lg border border-neutral-700 px-3 py-1.5 text-sm text-neutral-200 transition hover:enabled:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download size={14} />
              {exportBusy ? 'Сохраняем…' : 'Скачать Excel'}
            </button>
            <span className="text-xs text-neutral-500">
              {projectorOpen ? 'Проектор подключён' : 'Проектор закрыт — кнопки показа недоступны'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <PushButton
              onClick={onPushRoundResults}
              disabled={!projectorOpen || !round}
              icon={<Flag size={14} />}
              label={round ? `Показать итоги «${round.title || `Раунд ${round.num}`}»` : 'Показать итоги раунда'}
            />
            <LeaderboardPushControls
              page={leaderboardPage}
              teamCount={quiz.teams.length}
              disabled={!projectorOpen}
              onPush={onPushLeaderboard}
              onReset={() => setLeaderboardPage(0)}
            />
            <PushButton
              onClick={onPushFinal}
              disabled={!projectorOpen}
              icon={<span style={{ fontSize: 14 }}>🏆</span>}
              label="Финал"
              hotkey="F"
              primary
            />
          </div>
        </footer>
      </div>
    </div>,
    document.body
  )
}

function RoundsPicker({
  rounds,
  activeIdx,
  onPick
}: {
  rounds: Round[]
  activeIdx: number
  onPick: (i: number) => void
}): JSX.Element {
  if (rounds.length === 0) return <div className="h-px shrink-0 bg-neutral-800" />

  const prev = (): void => onPick(Math.max(0, activeIdx - 1))
  const next = (): void => onPick(Math.min(rounds.length - 1, activeIdx + 1))

  return (
    <div className="flex shrink-0 items-center gap-2 border-b border-neutral-800 bg-neutral-900/50 px-4 py-2.5">
      <button
        onClick={prev}
        disabled={activeIdx === 0}
        className="grid h-7 w-7 place-items-center rounded border border-neutral-700 text-neutral-300 transition hover:enabled:bg-neutral-800 disabled:opacity-30"
        aria-label="Предыдущий раунд"
      >
        <ChevronLeft size={14} />
      </button>
      <div className="flex flex-1 flex-wrap gap-1.5">
        {rounds.map((r, i) => {
          const active = i === activeIdx
          return (
            <button
              key={r.id}
              onClick={() => onPick(i)}
              style={
                active
                  ? { background: r.color, color: '#0a0a0a', borderColor: r.color }
                  : undefined
              }
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                active
                  ? ''
                  : 'border-neutral-700 text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              <span className="opacity-80">Раунд {r.num}</span>
              {r.title ? <span>·</span> : null}
              {r.title ? <span className="max-w-[160px] truncate">{r.title}</span> : null}
            </button>
          )
        })}
      </div>
      <button
        onClick={next}
        disabled={activeIdx >= rounds.length - 1}
        className="grid h-7 w-7 place-items-center rounded border border-neutral-700 text-neutral-300 transition hover:enabled:bg-neutral-800 disabled:opacity-30"
        aria-label="Следующий раунд"
      >
        <ChevronRight size={14} />
      </button>
    </div>
  )
}

interface ScoreMatrixProps {
  quiz: Quiz
  round: Round
  scores: Record<string, Record<string, number>>
  onToggle: (teamId: string, questionId: string, points: number) => void
  onSet: (teamId: string, questionId: string, points: number) => void
}

function ScoreMatrix({ quiz, round, scores, onToggle, onSet }: ScoreMatrixProps): JSX.Element {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-separate" style={{ borderSpacing: 0 }}>
        <thead className="sticky top-0 z-10 bg-neutral-950">
          <tr>
            <th className="sticky left-0 z-20 min-w-[180px] bg-neutral-950 px-3 py-2 text-left text-xs uppercase tracking-widest text-neutral-500">
              Команда
            </th>
            {round.questions.map((q, i) => (
              <th
                key={q.id}
                className="px-2 py-2 text-center text-xs text-neutral-500"
                title={q.text}
              >
                <div className="flex flex-col items-center gap-0.5">
                  <span className="font-semibold text-neutral-300">Q{i + 1}</span>
                  <span className="text-[10px] text-neutral-500">+{q.points}</span>
                </div>
              </th>
            ))}
            <th className="px-3 py-2 text-center text-xs uppercase tracking-widest text-neutral-500">
              Σ раунд
            </th>
            <th className="px-3 py-2 text-center text-xs uppercase tracking-widest text-neutral-500">
              Σ итог
            </th>
          </tr>
        </thead>
        <tbody>
          {quiz.teams.map((team, rowIdx) => {
            const teamScores = scores[team.id] ?? {}
            const roundSum = round.questions.reduce(
              (sum, q) => sum + (teamScores[q.id] ?? 0),
              0
            )
            const totalSum = Object.values(teamScores).reduce((sum, v) => sum + v, 0)
            return (
              <tr
                key={team.id}
                className={rowIdx % 2 === 0 ? 'bg-neutral-900/30' : 'bg-neutral-900/10'}
              >
                <td className="sticky left-0 z-10 min-w-[180px] border-r border-neutral-800/60 bg-neutral-900/95 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block h-3 w-3 shrink-0 rounded-full"
                      style={{ background: team.color ?? '#888' }}
                    />
                    <span className="truncate text-sm text-neutral-100">{team.name}</span>
                  </div>
                </td>
                {round.questions.map((q) => {
                  const value = teamScores[q.id] ?? 0
                  const correct = value > 0
                  return (
                    <td key={q.id} className="px-1 py-1 text-center">
                      <CellButton
                        correct={correct}
                        value={value}
                        defaultPoints={q.points}
                        onClick={() => onToggle(team.id, q.id, q.points)}
                        onContextMenu={(e) => {
                          // Right-click clears to 0 quickly without un-toggling logic
                          e.preventDefault()
                          onSet(team.id, q.id, 0)
                        }}
                      />
                    </td>
                  )
                })}
                <td className="px-3 py-2 text-center font-mono text-sm" style={{ color: round.color }}>
                  +{roundSum}
                </td>
                <td className="px-3 py-2 text-center font-mono text-sm font-semibold text-neutral-100">
                  {totalSum}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function CellButton({
  correct,
  value,
  defaultPoints,
  onClick,
  onContextMenu
}: {
  correct: boolean
  value: number
  defaultPoints: number
  onClick: () => void
  onContextMenu: (e: React.MouseEvent) => void
}): JSX.Element {
  // If value is non-zero but doesn't match the default question points, show
  // the actual value so the host doesn't lose track of partial credit.
  const showCustom = correct && value !== defaultPoints
  return (
    <button
      onClick={onClick}
      onContextMenu={onContextMenu}
      title="ЛКМ — переключить · ПКМ — сбросить в 0"
      className={`grid h-10 w-10 place-items-center rounded-md border text-sm transition ${
        correct
          ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30'
          : 'border-neutral-700/70 bg-neutral-900/40 text-neutral-600 hover:border-neutral-500 hover:bg-neutral-800'
      }`}
    >
      {correct ? (
        showCustom ? <span className="font-semibold">{value}</span> : <Check size={16} />
      ) : (
        <span className="text-neutral-700">·</span>
      )}
    </button>
  )
}

function PushButton({
  onClick,
  disabled,
  icon,
  label,
  hotkey,
  primary
}: {
  onClick: () => void
  disabled?: boolean
  icon: JSX.Element
  label: string
  hotkey?: string
  primary?: boolean
}): JSX.Element {
  const base = 'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-40'
  const tone = primary
    ? 'bg-sand-400 text-neutral-900 hover:enabled:bg-sand-300'
    : 'border border-neutral-700 text-neutral-200 hover:enabled:bg-neutral-800'
  return (
    <button onClick={onClick} disabled={disabled} className={`${base} ${tone}`}>
      {icon}
      <span>{label}</span>
      {hotkey && (
        <kbd
          className={`rounded px-1 py-0.5 text-[10px] ${
            primary ? 'bg-neutral-900/20 text-neutral-800' : 'bg-neutral-800 text-neutral-400'
          }`}
        >
          {hotkey}
        </kbd>
      )}
    </button>
  )
}

/**
 * Combined "Общий лидерборд" push button + page indicator + reset.
 * Reset and page indicator are only shown when the team list spans more
 * than one page; otherwise it collapses to a single button.
 */
function LeaderboardPushControls({
  page,
  teamCount,
  disabled,
  onPush,
  onReset
}: {
  page: number
  teamCount: number
  disabled: boolean
  onPush: () => void
  onReset: () => void
}): JSX.Element {
  const totalPages = Math.max(1, Math.ceil(teamCount / LEADERBOARD_PAGE_SIZE))
  const safePage = Math.min(page, totalPages - 1)
  const multi = totalPages > 1

  return (
    <div className="flex items-center gap-1">
      <PushButton
        onClick={onPush}
        disabled={disabled}
        icon={<Trophy size={14} />}
        label={multi ? `Лидерборд · стр. ${safePage + 1}/${totalPages}` : 'Общий лидерборд'}
        hotkey="L"
      />
      {multi && (
        <button
          onClick={onReset}
          disabled={disabled || safePage === 0}
          title="Сбросить к первой странице"
          className="grid h-7 w-7 place-items-center rounded-md border border-neutral-700 text-neutral-300 transition hover:enabled:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="К первой странице"
        >
          <RotateCcw size={12} />
        </button>
      )}
    </div>
  )
}

function EmptyState({ message }: { message: string }): JSX.Element {
  return (
    <div className="rounded-lg border border-dashed border-neutral-800 px-6 py-12 text-center text-sm text-neutral-500">
      {message}
    </div>
  )
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} ГБ`
}
