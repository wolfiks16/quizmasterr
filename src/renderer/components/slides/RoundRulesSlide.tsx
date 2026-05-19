import type { Round, Theme } from '../../../shared/types'
import SlideFrame, { AccentBadge } from './SlideFrame'

interface RoundRulesSlideProps {
  round: Round
  theme: Theme
}

export default function RoundRulesSlide({ round, theme }: RoundRulesSlideProps): JSX.Element {
  return (
    <SlideFrame theme={theme} accent={round.color}>
      <div className="flex flex-col" style={{ gap: '3cqi' }}>
        <AccentBadge accent={round.color}>Правила</AccentBadge>
        <h2 style={{ fontSize: '7cqi', fontWeight: 700, lineHeight: 1.1 }}>
          {round.title || `Раунд ${round.num}`}
        </h2>
      </div>
      <ol
        className="mt-auto flex flex-col"
        style={{ gap: '2.5cqi', fontSize: '4cqi', lineHeight: 1.3 }}
      >
        {round.rules.map((rule, i) => (
          <li key={i} className="flex items-start" style={{ gap: '2cqi' }}>
            <span
              className="inline-flex shrink-0 items-center justify-center rounded-full"
              style={{
                width: '5cqi',
                height: '5cqi',
                background: round.color,
                color: '#0a0a0a',
                fontWeight: 700,
                fontSize: '3cqi'
              }}
            >
              {i + 1}
            </span>
            <span>{rule}</span>
          </li>
        ))}
      </ol>
    </SlideFrame>
  )
}
