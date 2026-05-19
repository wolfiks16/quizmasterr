import { Minus, Plus, Trophy } from 'lucide-react'
import type { Slide } from '../../../shared/slides'
import type { Question, Quiz, Team } from '../../../shared/types'
import { teamTotal, useHostStore } from '../../store/hostStore'
import { useProjectorStore } from '../../store/projectorStore'

interface TeamsPanelProps {
  quiz: Quiz
  slide: Slide
}

export default function TeamsPanel({ quiz, slide }: TeamsPanelProps): JSX.Element {
  const projectorOpen = useProjectorStore((s) => s.isOpen)

  const activeQuestion = pickActiveQuestion(slide)

  const showLeaderboardOnProjector = (): void => {
    void window.api.projector.send({
      slide: { kind: 'leaderboard', teams: quiz.teams },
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
        ) : activeQuestion ? (
          <ScoringForQuestion teams={quiz.teams} question={activeQuestion} />
        ) : (
          <LeaderboardList teams={quiz.teams} accent={quiz.theme.accentColor} />
        )}
      </div>
    </div>
  )
}

function pickActiveQuestion(slide: Slide): Question | null {
  if (slide.kind === 'question' || slide.kind === 'answer') return slide.question
  return null
}

interface ScoringForQuestionProps {
  teams: Team[]
  question: Question
}

function ScoringForQuestion({ teams, question }: ScoringForQuestionProps): JSX.Element {
  const { scores, awardPoints, toggleCorrect } = useHostStore()

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-lg border border-neutral-800 bg-neutral-900/40 px-3 py-2 text-xs text-neutral-400">
        Идёт вопрос — отмечайте, кто угадал. Галочка = +{question.points}{' '}
        {pointsLabel(question.points)}.
      </div>
      <ul className="flex flex-col gap-2">
        {teams.map((team) => {
          const value = scores[team.id]?.[question.id] ?? 0
          const correct = value > 0
          return (
            <li
              key={team.id}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 transition ${
                correct
                  ? 'border-emerald-700/50 bg-emerald-900/15'
                  : 'border-neutral-800 bg-neutral-900/40'
              }`}
            >
              <label className="flex shrink-0 cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={correct}
                  onChange={() => toggleCorrect(team.id, question.id, question.points)}
                  className="h-4 w-4 accent-emerald-500"
                />
              </label>
              <span
                className="inline-block h-3 w-3 shrink-0 rounded-full"
                style={{ background: team.color ?? '#888' }}
              />
              <span className="flex-1 truncate text-sm text-neutral-100">{team.name}</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => awardPoints(team.id, question.id, Math.max(0, value - 1))}
                  className="grid h-7 w-7 place-items-center rounded border border-neutral-700 text-neutral-300 transition hover:bg-neutral-800"
                  aria-label="Минус балл"
                >
                  <Minus size={12} />
                </button>
                <input
                  type="number"
                  min={0}
                  value={value}
                  onChange={(e) =>
                    awardPoints(team.id, question.id, Math.max(0, Number(e.target.value)))
                  }
                  className="w-12 rounded border border-neutral-700 bg-neutral-950 px-1.5 py-1 text-center text-sm text-neutral-100 outline-none focus:border-sand-400"
                />
                <button
                  onClick={() => awardPoints(team.id, question.id, value + 1)}
                  className="grid h-7 w-7 place-items-center rounded border border-neutral-700 text-neutral-300 transition hover:bg-neutral-800"
                  aria-label="Плюс балл"
                >
                  <Plus size={12} />
                </button>
              </div>
            </li>
          )
        })}
      </ul>
      <MiniLeaderboard teams={teams} />
    </div>
  )
}

function LeaderboardList({ teams, accent }: { teams: Team[]; accent: string }): JSX.Element {
  const { scores } = useHostStore()
  const ranked = [...teams]
    .map((t) => ({ team: t, score: teamTotal(scores, t.id) }))
    .sort((a, b) => b.score - a.score)

  return (
    <ul className="flex flex-col gap-2">
      {ranked.map((row, i) => (
        <li
          key={row.team.id}
          className="flex items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-900/40 px-3 py-2"
        >
          <span className="w-5 text-right text-sm text-neutral-500">{i + 1}.</span>
          <span
            className="inline-block h-3 w-3 rounded-full"
            style={{ background: row.team.color ?? '#888' }}
          />
          <span className="flex-1 truncate text-sm text-neutral-100">{row.team.name}</span>
          <span style={{ color: accent, fontWeight: 700 }}>{row.score}</span>
        </li>
      ))}
    </ul>
  )
}

function MiniLeaderboard({ teams }: { teams: Team[] }): JSX.Element {
  const { scores } = useHostStore()
  const ranked = [...teams]
    .map((t) => ({ team: t, score: teamTotal(scores, t.id) }))
    .sort((a, b) => b.score - a.score)
  const top = ranked.slice(0, 3)

  if (top.length === 0) return <></>
  return (
    <div className="mt-2 rounded-lg border border-neutral-800 bg-neutral-950/60 p-2">
      <div className="mb-1 text-[10px] uppercase tracking-widest text-neutral-500">Топ-3</div>
      <ul className="flex flex-col gap-1 text-sm">
        {top.map((row, i) => (
          <li key={row.team.id} className="flex items-center gap-2">
            <span className="w-4 text-center">{['🥇', '🥈', '🥉'][i]}</span>
            <span className="flex-1 truncate">{row.team.name}</span>
            <span className="font-mono text-neutral-300">{row.score}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function pointsLabel(n: number): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'балл'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'балла'
  return 'баллов'
}
