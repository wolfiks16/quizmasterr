import type { Question, Round, Theme } from '../../../shared/types'
import { mediaUrl } from '../../lib/mediaUrl'
import SlideFrame, { AccentBadge } from './SlideFrame'

interface AnswerSlideProps {
  round: Round
  question: Question
  questionIndex: number
  theme: Theme
  quizId: string
}

export default function AnswerSlide({
  round,
  question,
  questionIndex,
  theme,
  quizId
}: AnswerSlideProps): JSX.Element {
  const correct = computeCorrect(question)
  const answerMedia =
    question.type === 'media' ? mediaUrl(quizId, question.answerMediaPath) : null

  return (
    <SlideFrame theme={theme} accent={round.color}>
      <AccentBadge accent={round.color}>Ответ {questionIndex + 1}</AccentBadge>
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div
          style={{
            fontSize: '3cqi',
            opacity: 0.6,
            marginBottom: '2cqi'
          }}
        >
          Правильный ответ
        </div>
        <div
          style={{
            fontSize: correct.length > 30 ? '8cqi' : '12cqi',
            fontWeight: 800,
            color: round.color,
            lineHeight: 1.05,
            maxWidth: '90%'
          }}
        >
          {correct || <span style={{ opacity: 0.4 }}>пусто</span>}
        </div>
        {answerMedia && <AnswerMedia url={answerMedia} path={question.type === 'media' ? question.answerMediaPath : undefined} />}
        {question.fact && (
          <div
            style={{
              fontSize: '3cqi',
              lineHeight: 1.35,
              opacity: 0.75,
              marginTop: '4cqi',
              maxWidth: '70%',
              fontStyle: 'italic'
            }}
          >
            {question.fact}
          </div>
        )}
      </div>
    </SlideFrame>
  )
}

function computeCorrect(question: Question): string {
  switch (question.type) {
    case 'abcd':
      return question.options[question.correctIndex] ?? ''
    case 'open':
    case 'media':
      return question.correctAnswer
    case 'placeholder':
      return ''
  }
}

function AnswerMedia({ url, path }: { url: string; path?: string }): JSX.Element {
  const ext = path?.split('.').pop()?.toLowerCase() ?? ''
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) {
    return (
      <img
        src={url}
        alt=""
        style={{
          maxHeight: '30cqh',
          maxWidth: '60cqw',
          marginTop: '3cqi',
          borderRadius: '2cqi'
        }}
      />
    )
  }
  if (['mp4', 'webm', 'mov', 'mkv'].includes(ext)) {
    return (
      <video
        src={url}
        controls
        style={{ maxHeight: '30cqh', maxWidth: '60cqw', marginTop: '3cqi' }}
      />
    )
  }
  return <audio src={url} controls style={{ marginTop: '3cqi', width: '40cqw' }} />
}
