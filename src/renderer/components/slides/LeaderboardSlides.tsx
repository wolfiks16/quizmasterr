import type { Team, Theme } from '../../../shared/types'
import { totalScore } from '../../../shared/slides'
import SlideFrame, { AccentBadge } from './SlideFrame'

const MEDALS = ['🥇', '🥈', '🥉']

interface LeaderboardSlideProps {
  teams: Team[]
  theme: Theme
}

export function LeaderboardSlide({ teams, theme }: LeaderboardSlideProps): JSX.Element {
  const ranked = rank(teams)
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
          {ranked.map((row, i) => (
            <TeamRow key={row.team.id} index={i} name={row.team.name} score={row.score} color={row.team.color} accent={theme.accentColor} />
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
  const ranked = rank(teams)
  const winner = ranked[0]
  const others = ranked.slice(1)

  return (
    <SlideFrame theme={theme}>
      <div className="flex flex-col items-center text-center">
        <AccentBadge accent={theme.accentColor}>Финал</AccentBadge>
        <div style={{ fontSize: '6cqi', opacity: 0.7, marginTop: '2cqi' }}>
          Победитель квиза
        </div>
        {winner ? (
          <>
            <div style={{ fontSize: '20cqi', lineHeight: 1, marginTop: '1cqi' }}>🏆</div>
            <div
              style={{
                fontSize: '13cqi',
                fontWeight: 800,
                color: theme.accentColor,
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
        ) : (
          <div style={{ fontSize: '5cqi', opacity: 0.5, marginTop: '4cqi' }}>
            Команды не добавлены
          </div>
        )}
      </div>
      {others.length > 0 && (
        <ul
          className="mt-auto flex flex-col"
          style={{ gap: '1cqi', fontSize: '3.2cqi' }}
        >
          {others.map((row, i) => (
            <TeamRow
              key={row.team.id}
              index={i + 1}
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

interface TeamRowProps {
  index: number
  name: string
  score: number
  color?: string
  accent: string
}

function TeamRow({ index, name, score, color, accent }: TeamRowProps): JSX.Element {
  const medal = MEDALS[index]
  return (
    <li
      className="flex items-center"
      style={{
        gap: '2cqi',
        padding: '1.5cqi 2cqi',
        borderRadius: '1.5cqi',
        background: index === 0 ? `${accent}26` : 'rgba(0,0,0,0.04)'
      }}
    >
      <span style={{ width: '5cqi', textAlign: 'center', fontSize: '3.5cqi' }}>
        {medal ?? `${index + 1}.`}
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

function rank(teams: Team[]): Array<{ team: Team; score: number }> {
  return teams.map((t) => ({ team: t, score: totalScore(t) })).sort((a, b) => b.score - a.score)
}

function pointsLabel(n: number): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'балл'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'балла'
  return 'баллов'
}
