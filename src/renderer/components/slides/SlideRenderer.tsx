import type { Slide } from '../../../shared/slides'
import type { Theme } from '../../../shared/types'
import AnswerSlide from './AnswerSlide'
import { LeaderboardSlide, FinalSlide } from './LeaderboardSlides'
import QuestionSlide from './QuestionSlide'
import RoundIntroSlide from './RoundIntroSlide'
import RoundRulesSlide from './RoundRulesSlide'
import { RoundCollectSlide, RoundEndSlide, RoundRepeatSlide } from './SimpleRoundSlides'

interface SlideRendererProps {
  slide: Slide
  theme: Theme
  quizId: string
}

/**
 * Universal slide renderer — dispatches to a per-kind component.
 * The output is a 16:9 self-contained block whose internal sizing is driven
 * by container queries (cqi units), so the same component works at thumbnail
 * size, modal preview, or full-screen projector.
 */
export default function SlideRenderer({
  slide,
  theme,
  quizId
}: SlideRendererProps): JSX.Element {
  switch (slide.kind) {
    case 'round-intro':
      return <RoundIntroSlide round={slide.round} theme={theme} />
    case 'round-rules':
      return <RoundRulesSlide round={slide.round} theme={theme} />
    case 'question':
      return (
        <QuestionSlide
          round={slide.round}
          question={slide.question}
          questionIndex={slide.questionIndex}
          theme={theme}
          quizId={quizId}
        />
      )
    case 'round-repeat':
      return <RoundRepeatSlide round={slide.round} theme={theme} />
    case 'round-collect':
      return <RoundCollectSlide round={slide.round} theme={theme} />
    case 'answer':
      return (
        <AnswerSlide
          round={slide.round}
          question={slide.question}
          questionIndex={slide.questionIndex}
          theme={theme}
          quizId={quizId}
        />
      )
    case 'round-end':
      return <RoundEndSlide round={slide.round} teams={slide.teams} theme={theme} />
    case 'leaderboard':
      return <LeaderboardSlide teams={slide.teams} page={slide.page} theme={theme} />
    case 'final':
      return <FinalSlide teams={slide.teams} theme={theme} />
  }
}
