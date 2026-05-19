import type { Round, Theme } from '../../../shared/types'
import SlideFrame, { AccentBadge } from './SlideFrame'

interface RoundIntroSlideProps {
  round: Round
  theme: Theme
}

export default function RoundIntroSlide({ round, theme }: RoundIntroSlideProps): JSX.Element {
  return (
    <SlideFrame theme={theme} accent={round.color}>
      <div className="flex h-full flex-col items-center justify-center text-center">
        <AccentBadge accent={round.color}>Раунд {round.num}</AccentBadge>
        {round.emoji && (
          <div style={{ fontSize: '20cqi', lineHeight: 1, marginTop: '3cqi' }}>
            {round.emoji}
          </div>
        )}
        <h1
          style={{
            fontSize: '11cqi',
            lineHeight: 1.05,
            fontWeight: 700,
            color: round.color,
            marginTop: '3cqi',
            maxWidth: '90%'
          }}
        >
          {round.title || 'Без названия'}
        </h1>
        {round.description && (
          <p
            style={{
              fontSize: '3cqi',
              opacity: 0.7,
              marginTop: '2cqi',
              maxWidth: '70%'
            }}
          >
            {round.description}
          </p>
        )}
      </div>
    </SlideFrame>
  )
}
