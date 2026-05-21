import { Table, Trophy } from 'lucide-react'
import type { Team } from '../../../shared/types'
import type { Quiz } from '../../../shared/types'
import { rankTeams } from '../../../shared/slides'
import { teamsWithLiveScores } from '../../lib/hostScores'
import { useHostStore } from '../../store/hostStore'
import { useProjectorStore } from '../../store/projectorStore'

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }

interface TeamsPanelProps {
  quiz: Quiz
}

/**
 * Right-column status pane. Score entry now lives in the ScoreSheet modal —
 * this column only shows the running leaderboard and the controls to open
 * the sheet or push leaderboard slides onto the projector.
 */
export default function TeamsPanel({ quiz }: TeamsPanelProps): JSX.Element {
  const projectorOpen = useProjectorStore((s) => s.isOpen)
  const scores = useHostStore((s) => s.scores)
  const openScoreSheet = useHostStore((s) => s.openScoreSheet)

  const showLeaderboardOnProjector = (): void => {
    void window.api.projector.send({
      slide: { kind: 'leaderboard', teams: teamsWithLiveScores(quiz.teams, scores) },
      theme: quiz.theme,
      quizId: quiz.id
    })
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between border-b border-neutral-800 px-4 py-3">
        <span className="text-xs uppercase tracking-widest text-neutral-500">Команды</span>
        <button
          onClick={showLeaderboardOnProjector}
          disabled={!projectorOpen || quiz.teams.length === 0}
          title="L · Показать общий лидерборд на проекторе"
          className="flex items-center gap-1.5 rounded-md border border-neutral-700 px-2 py-1 text-xs text-neutral-300 transition hover:enabled:bg-neutral-800 disabled:opacity-40"
        >
          <Trophy size={12} /> Лидерборд
          <kbd className="rounded bg-neutral-800 px-1 py-0.5 text-[10px] text-neutral-400">L</kbd>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {quiz.teams.length === 0 ? (
          <div className="rounded-lg border border-dashed border-neutral-800 px-4 py-8 text-center text-sm text-neutral-500">
            Команды не добавлены. Откройте редактор → «👥 Команды».
          </div>
        ) : (
          <LeaderboardList teams={quiz.teams} accent={quiz.theme.accentColor} />
        )}
      </div>

      <div className="shrink-0 border-t border-neutral-800 p-3">
        <button
          onClick={openScoreSheet}
          disabled={quiz.teams.length === 0 || quiz.rounds.length === 0}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-sand-400 px-3 py-2 text-sm font-medium text-neutral-900 transition hover:enabled:bg-sand-300 disabled:cursor-not-allowed disabled:opacity-40"
          title="S · Открыть табло счёта"
        >
          <Table size={14} /> Открыть табло
          <kbd className="rounded bg-neutral-900/20 px-1 py-0.5 text-[10px] text-neutral-800">S</kbd>
        </button>
      </div>
    </div>
  )
}

function LeaderboardList({ teams, accent }: { teams: Team[]; accent: string }): JSX.Element {
  const scores = useHostStore((s) => s.scores)
  // Bake live scores into teams so rankTeams sees the right values
  const liveTeams = teams.map((t) => ({ ...t, scores: scores[t.id] ?? {} }))
  const ranked = rankTeams(liveTeams)

  return (
    <ul className="flex flex-col gap-2">
      {ranked.map((row) => {
        const medal = MEDALS[row.rank]
        const isLeader = row.rank === 1 && row.score > 0
        return (
          <li
            key={row.team.id}
            className={`flex items-center gap-3 rounded-lg border px-3 py-2 ${
              isLeader
                ? 'border-sand-500/50 bg-sand-500/10'
                : 'border-neutral-800 bg-neutral-900/40'
            }`}
          >
            <span
              className="w-6 text-center text-sm"
              style={{ color: medal ? undefined : 'rgb(115 115 115)' }}
            >
              {medal ?? `${row.rank}.`}
            </span>
            <span
              className="inline-block h-3 w-3 rounded-full"
              style={{ background: row.team.color ?? '#888' }}
            />
            <span className="flex-1 truncate text-sm text-neutral-100">{row.team.name}</span>
            <span style={{ color: accent, fontWeight: 700 }}>{row.score}</span>
          </li>
        )
      })}
    </ul>
  )
}
