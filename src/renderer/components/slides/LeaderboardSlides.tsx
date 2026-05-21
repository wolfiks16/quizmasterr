import { LEADERBOARD_PAGE_SIZE, rankTeams, type RankedTeam } from '../../../shared/slides'
import type { Team, Theme } from '../../../shared/types'
import SlideFrame, { AccentBadge } from './SlideFrame'
import {
  finalHeroLayout,
  rowLayoutForCount,
  type FinalHeroLayout,
  type RowLayout
} from './slideLayout'

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }

interface LeaderboardSlideProps {
  teams: Team[]
  /** 0-based page index. Defaults to 0 if undefined. */
  page?: number
  theme: Theme
}

export function LeaderboardSlide({
  teams,
  page = 0,
  theme
}: LeaderboardSlideProps): JSX.Element {
  // Rank across the FULL team list, then slice by page, so ranks remain
  // meaningful (#9 on page 2 still says "9", not "1").
  const ranked = rankTeams(teams)
  const totalPages = Math.max(1, Math.ceil(ranked.length / LEADERBOARD_PAGE_SIZE))
  const safePage = Math.min(Math.max(0, page), totalPages - 1)
  const start = safePage * LEADERBOARD_PAGE_SIZE
  const slice = ranked.slice(start, start + LEADERBOARD_PAGE_SIZE)
  const layout = rowLayoutForCount(slice.length)

  return (
    <SlideFrame theme={theme}>
      <div className="flex items-start justify-between" style={{ gap: '2cqi' }}>
        <AccentBadge accent={theme.accentColor}>Лидерборд</AccentBadge>
        {totalPages > 1 && (
          <div
            style={{
              fontSize: '2.4cqi',
              opacity: 0.55,
              padding: '0.6cqi 1.4cqi',
              borderRadius: '999px',
              border: '0.15cqi solid currentColor'
            }}
          >
            Страница {safePage + 1} из {totalPages}
          </div>
        )}
      </div>
      <h2
        style={{
          fontSize: '6cqi',
          fontWeight: 700,
          marginTop: '1cqi',
          marginBottom: '1.5cqi'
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
        <ul
          className="mt-auto flex flex-col"
          style={{ gap: layout.rowGap, fontSize: layout.rowFs }}
        >
          {slice.map((row) => (
            <TeamRow
              key={row.team.id}
              rank={row.rank}
              name={row.team.name}
              score={row.score}
              color={row.team.color}
              accent={theme.accentColor}
              layout={layout}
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

/**
 * Final / winners slide. Shows only the team(s) tied for first place — the
 * full ranking belongs on the Leaderboard slide that the host pushes
 * separately. With multiple winners they share the spotlight in a flex grid.
 */
export function FinalSlide({ teams, theme }: FinalSlideProps): JSX.Element {
  const ranked = rankTeams(teams)
  const winners = ranked.filter((r) => r.rank === 1)
  const multiWinner = winners.length > 1
  const hero = finalHeroLayout(winners.length, 0)

  return (
    <SlideFrame theme={theme}>
      <div className="flex h-full min-h-0 flex-col items-center justify-center text-center">
        <AccentBadge accent={theme.accentColor}>Финал</AccentBadge>
        <div
          style={{
            fontSize: '4cqi',
            opacity: 0.7,
            marginTop: '2cqi',
            marginBottom: '1cqi'
          }}
        >
          {multiWinner ? 'Победители квиза — ничья!' : 'Победитель квиза'}
        </div>
        {winners.length === 0 ? (
          <div style={{ fontSize: '5cqi', opacity: 0.5, marginTop: '4cqi' }}>
            Команды не добавлены
          </div>
        ) : multiWinner ? (
          <WinnersGrid winners={winners} accent={theme.accentColor} hero={hero} />
        ) : (
          <SingleWinner winner={winners[0]!} accent={theme.accentColor} hero={hero} />
        )}
      </div>
    </SlideFrame>
  )
}

function SingleWinner({
  winner,
  accent,
  hero
}: {
  winner: RankedTeam
  accent: string
  hero: FinalHeroLayout
}): JSX.Element {
  return (
    <>
      <div style={{ fontSize: hero.trophyFs, lineHeight: 1, marginTop: '1cqi' }}>🏆</div>
      <div
        style={{
          fontSize: hero.nameFs,
          fontWeight: 800,
          color: accent,
          lineHeight: 1.05,
          marginTop: '1cqi'
        }}
      >
        {winner.team.name}
      </div>
      <div style={{ fontSize: hero.scoreFs, opacity: 0.7, marginTop: '1cqi' }}>
        {winner.score} {pointsLabel(winner.score)}
      </div>
    </>
  )
}

function WinnersGrid({
  winners,
  accent,
  hero
}: {
  winners: RankedTeam[]
  accent: string
  hero: FinalHeroLayout
}): JSX.Element {
  return (
    <div
      className="flex w-full flex-wrap items-end justify-center"
      style={{ gap: hero.gridGap, marginTop: '2cqi' }}
    >
      {winners.map((w) => (
        <div
          key={w.team.id}
          className="flex flex-col items-center text-center"
          style={{ minWidth: '18cqi', maxWidth: '32cqi' }}
        >
          <div style={{ fontSize: hero.trophyFs, lineHeight: 1 }}>🏆</div>
          <div
            style={{
              fontSize: hero.nameFs,
              fontWeight: 800,
              color: accent,
              lineHeight: 1.1,
              marginTop: '1cqi',
              wordBreak: 'break-word'
            }}
          >
            {w.team.name}
          </div>
          <div style={{ fontSize: hero.scoreFs, opacity: 0.7, marginTop: '0.5cqi' }}>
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
  layout: RowLayout
}

function TeamRow({ rank, name, score, color, accent, layout }: TeamRowProps): JSX.Element {
  const medal = MEDALS[rank]
  return (
    <li
      className="flex items-center"
      style={{
        gap: '2cqi',
        padding: `${layout.rowPadY} ${layout.rowPadX}`,
        borderRadius: layout.borderRadius,
        background: rank === 1 ? `${accent}26` : 'rgba(0,0,0,0.04)'
      }}
    >
      <span
        style={{
          width: layout.rankWidth,
          textAlign: 'center',
          fontSize: medal ? layout.rankFs : 'inherit',
          opacity: medal ? 1 : 0.6
        }}
      >
        {medal ?? `${rank}.`}
      </span>
      <span
        className="inline-block shrink-0 rounded-full"
        style={{
          width: layout.dotSize,
          height: layout.dotSize,
          background: color ?? '#888'
        }}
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
