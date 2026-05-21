import type { Round, Team, Theme } from '../../../shared/types'
import { rankTeamsByRound } from '../../../shared/slides'
import SlideFrame, { AccentBadge } from './SlideFrame'
import { LINE_HEIGHT, rowLayoutForCount } from './slideLayout'

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }

interface RoundRepeatSlideProps {
  round: Round
  theme: Theme
}

export function RoundRepeatSlide({ round, theme }: RoundRepeatSlideProps): JSX.Element {
  return (
    <SlideFrame theme={theme} accent={round.color}>
      <div className="flex flex-col" style={{ gap: '3cqi' }}>
        <AccentBadge accent={round.color}>Повтор вопросов</AccentBadge>
        <h2 style={{ fontSize: '6cqi', fontWeight: 700, lineHeight: 1.1 }}>
          Прежде чем сдадите ответы
        </h2>
      </div>
      <ol
        className="mt-auto flex flex-col"
        style={{ gap: '1.5cqi', fontSize: '3cqi', lineHeight: 1.3 }}
      >
        {round.questions.map((q, i) => (
          <li key={q.id} className="flex items-start" style={{ gap: '1.5cqi' }}>
            <span
              className="inline-flex shrink-0 items-center justify-center rounded-full"
              style={{
                width: '4cqi',
                height: '4cqi',
                background: round.color,
                color: '#0a0a0a',
                fontWeight: 700,
                fontSize: '2.4cqi'
              }}
            >
              {i + 1}
            </span>
            <span style={{ opacity: 0.85 }}>{q.text || <em>без текста</em>}</span>
          </li>
        ))}
      </ol>
    </SlideFrame>
  )
}

interface RoundCollectSlideProps {
  round: Round
  theme: Theme
}

export function RoundCollectSlide({ round, theme }: RoundCollectSlideProps): JSX.Element {
  return (
    <SlideFrame theme={theme} accent={round.color}>
      <div className="flex h-full flex-col items-center justify-center text-center">
        <div style={{ fontSize: '20cqi', lineHeight: 1 }}>⏱️</div>
        <h1
          style={{
            fontSize: '11cqi',
            fontWeight: 800,
            color: round.color,
            lineHeight: 1,
            marginTop: '3cqi'
          }}
        >
          Сдавайте ответы
        </h1>
        <p style={{ fontSize: '3cqi', opacity: 0.7, marginTop: '2cqi' }}>
          Бланки — ведущему
        </p>
      </div>
    </SlideFrame>
  )
}

interface RoundEndSlideProps {
  round: Round
  teams: Team[]
  theme: Theme
}

export function RoundEndSlide({ round, teams, theme }: RoundEndSlideProps): JSX.Element {
  const ranked = rankTeamsByRound(teams, round)
  const layout = rowLayoutForCount(ranked.length)

  return (
    <SlideFrame theme={theme} accent={round.color}>
      <div className="shrink-0" style={{ marginBottom: '1.5cqi' }}>
        <AccentBadge accent={round.color}>Раунд {round.num} — итоги</AccentBadge>
        <h2
          style={{
            fontSize: '4.5cqi',
            fontWeight: 700,
            lineHeight: 1.05,
            marginTop: '0.8cqi'
          }}
        >
          {round.title || `Раунд ${round.num}`}
        </h2>
      </div>
      {ranked.length === 0 ? (
        <div
          className="flex flex-1 items-center justify-center"
          style={{ fontSize: '3cqi', opacity: 0.5 }}
        >
          Команды не добавлены
        </div>
      ) : (
        <ul
          className="flex flex-1 min-h-0 flex-col justify-center"
          style={{ gap: layout.rowGap, fontSize: layout.rowFs }}
        >
          {ranked.map((row) => {
            const medal = MEDALS[row.rank]
            return (
              <li
                key={row.team.id}
                className="flex items-center"
                style={{
                  gap: '2cqi',
                  padding: `${layout.rowPadY} ${layout.rowPadX}`,
                  borderRadius: layout.borderRadius,
                  background: row.rank === 1 ? `${round.color}33` : 'rgba(0,0,0,0.04)',
                  lineHeight: LINE_HEIGHT
                }}
              >
                <span
                  style={{
                    width: layout.rankWidth,
                    textAlign: 'center',
                    fontWeight: 700,
                    opacity: medal ? 1 : 0.6,
                    fontSize: medal ? layout.rankFs : 'inherit',
                    lineHeight: 1
                  }}
                >
                  {medal ?? `${row.rank}.`}
                </span>
                <span
                  className="inline-block shrink-0 rounded-full"
                  style={{
                    width: layout.dotSize,
                    height: layout.dotSize,
                    background: row.team.color ?? '#888'
                  }}
                />
                <span className="flex-1 truncate">{row.team.name}</span>
                <span style={{ fontWeight: 700, color: round.color }}>+{row.score}</span>
              </li>
            )
          })}
        </ul>
      )}
    </SlideFrame>
  )
}
