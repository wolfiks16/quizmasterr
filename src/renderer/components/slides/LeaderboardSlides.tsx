import type { Team, Theme } from '../../../shared/types'
import { rankTeams, type RankedTeam } from '../../../shared/slides'
import SlideFrame, { AccentBadge } from './SlideFrame'

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }

interface LeaderboardSlideProps {
  teams: Team[]
  theme: Theme
}

export function LeaderboardSlide({ teams, theme }: LeaderboardSlideProps): JSX.Element {
  const ranked = rankTeams(teams)
  return (
    <SlideFrame theme={theme}>
      <AccentBadge accent={theme.accentColor}>Лидерборд</AccentBadge>
      <h2
        style={{
          fontSize: '7cqi',
          fontWeight: 700,
          marginTop: '1cqi',
          marginBottom: '2cqi'
        }}
      >
        Текущий счёт
      </h2>
      {ranked.length === 0 ? (
        <div
          className="flex flex-1 items-center justify-center"
          style={{ fontSize: '3cqi', opacity: 0.5 }}
        >
          Команды не добавлены
        </div>
      ) : (
        <ul className="mt-auto flex flex-col" style={{ gap: '1.5cqi', fontSize: '4cqi' }}>
          {ranked.map((row) => (
            <TeamRow
              key={row.team.id}
              rank={row.rank}
              name={row.team.name}
              score={row.score}
              color={row.team.color}
              accent={theme.accentColor}
            />
          ))}
        </ul>
      )}
    </SlideFrame>
  )
}

interface FinalSlideProps {
  teams: Team[]
  theme: Theme
}

export function FinalSlide({ teams, theme }: FinalSlideProps): JSX.Element {
  const ranked = rankTeams(teams)
  const winners = ranked.filter((r) => r.rank === 1)
  const others = ranked.filter((r) => r.rank > 1)
  const multiWinner = winners.length > 1

  return (
    <SlideFrame theme={theme}>
      <div className="flex flex-col items-center text-center">
        <AccentBadge accent={theme.accentColor}>Финал</AccentBadge>
        <div style={{ fontSize: '5cqi', opacity: 0.7, marginTop: '2cqi' }}>
          {multiWinner ? 'Победители квиза — ничья!' : 'Победитель квиза'}
        </div>
        {winners.length === 0 ? (
          <div style={{ fontSize: '5cqi', opacity: 0.5, marginTop: '4cqi' }}>
            Команды не добавлены
          </div>
        ) : multiWinner ? (
          <WinnersGrid winners={winners} accent={theme.accentColor} />
        ) : (
          <SingleWinner winner={winners[0]!} accent={theme.accentColor} />
        )}
      </div>
      {others.length > 0 && (
        <ul
          className="mt-auto flex flex-col"
          style={{ gap: '1cqi', fontSize: '3.2cqi' }}
        >
          {others.map((row) => (
            <TeamRow
              key={row.team.id}
              rank={row.rank}
              name={row.team.name}
              score={row.score}
              color={row.team.color}
              accent={theme.accentColor}
            />
          ))}
        </ul>
      )}
    </SlideFrame>
  )
}

function SingleWinner({ winner, accent }: { winner: RankedTeam; accent: string }): JSX.Element {
  return (
    <>
      <div style={{ fontSize: '18cqi', lineHeight: 1, marginTop: '1cqi' }}>🏆</div>
      <div
        style={{
          fontSize: '12cqi',
          fontWeight: 800,
          color: accent,
          lineHeight: 1,
          marginTop: '1cqi'
        }}
      >
        {winner.team.name}
      </div>
      <div style={{ fontSize: '4cqi', opacity: 0.7, marginTop: '1cqi' }}>
        {winner.score} {pointsLabel(winner.score)}
      </div>
    </>
  )
}

function WinnersGrid({
  winners,
  accent
}: {
  winners: RankedTeam[]
  accent: string
}): JSX.Element {
  // Trophy size and font scale down as the number of winners grows so the
  // group still fits inside the 16:9 frame at usual projector sizes.
  const trophyFs = winners.length <= 3 ? '11cqi' : winners.length <= 5 ? '8cqi' : '6cqi'
  const nameFs = winners.length <= 3 ? '6cqi' : winners.length <= 5 ? '4.5cqi' : '3.6cqi'
  const scoreFs = winners.length <= 3 ? '3cqi' : '2.4cqi'

  return (
    <div
      className="mt-[2cqi] flex w-full flex-wrap items-end justify-center"
      style={{ gap: '3cqi' }}
    >
      {winners.map((w) => (
        <div key={w.team.id} className="flex flex-col items-center text-center" style={{ minWidth: '20cqi', maxWidth: '32cqi' }}>
          <div style={{ fontSize: trophyFs, lineHeight: 1 }}>🏆</div>
          <div
            style={{
              fontSize: nameFs,
              fontWeight: 800,
              color: accent,
              lineHeight: 1.1,
              marginTop: '1cqi',
              wordBreak: 'break-word'
            }}
          >
            {w.team.name}
          </div>
          <div style={{ fontSize: scoreFs, opacity: 0.7, marginTop: '0.5cqi' }}>
            {w.score} {pointsLabel(w.score)}
          </div>
        </div>
      ))}
    </div>
  )
}

interface TeamRowProps {
  rank: number
  name: string
  score: number
  color?: string
  accent: string
}

function TeamRow({ rank, name, score, color, accent }: TeamRowProps): JSX.Element {
  const medal = MEDALS[rank]
  return (
    <li
      className="flex items-center"
      style={{
        gap: '2cqi',
        padding: '1.5cqi 2cqi',
        borderRadius: '1.5cqi',
        background: rank === 1 ? `${accent}26` : 'rgba(0,0,0,0.04)'
      }}
    >
      <span style={{ width: '5cqi', textAlign: 'center', fontSize: '3.5cqi' }}>
        {medal ?? `${rank}.`}
      </span>
      <span
        className="inline-block shrink-0 rounded-full"
        style={{ width: '2.5cqi', height: '2.5cqi', background: color ?? '#888' }}
      />
      <span className="flex-1 truncate">{name}</span>
      <span style={{ fontWeight: 700, color: accent }}>{score}</span>
    </li>
  )
}

function pointsLabel(n: number): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'балл'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'балла'
  return 'баллов'
}
