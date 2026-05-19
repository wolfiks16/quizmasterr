import type { ABCDQuestion, MediaQuestion, PlaceholderQuestion, Question, Round, Theme } from '../../../shared/types'
import { mediaUrl } from '../../lib/mediaUrl'
import SlideFrame, { AccentBadge } from './SlideFrame'

interface QuestionSlideProps {
  round: Round
  question: Question
  questionIndex: number
  theme: Theme
  quizId: string
}

export default function QuestionSlide({
  round,
  question,
  questionIndex,
  theme,
  quizId
}: QuestionSlideProps): JSX.Element {
  return (
    <SlideFrame theme={theme} accent={round.color}>
      <div className="flex items-center justify-between" style={{ gap: '2cqi' }}>
        <AccentBadge accent={round.color}>
          Вопрос {questionIndex + 1} · {question.points} {pointsLabel(question.points)}
        </AccentBadge>
        {question.hint && (
          <span
            style={{
              fontSize: '3cqi',
              opacity: 0.65,
              padding: '0.6cqi 1.5cqi',
              borderRadius: '999px',
              border: `0.2cqi solid ${round.color}`
            }}
          >
            {question.hint}
          </span>
        )}
      </div>

      <h2
        style={{
          fontSize: '6cqi',
          fontWeight: 600,
          lineHeight: 1.2,
          marginTop: '3cqi',
          maxWidth: '95%'
        }}
      >
        {question.text || <span style={{ opacity: 0.4 }}>Текст вопроса…</span>}
      </h2>

      <div className="mt-auto flex w-full flex-col" style={{ gap: '2cqi' }}>
        {question.type === 'abcd' && (
          <ABCDOptions question={question} accent={round.color} />
        )}
        {question.type === 'open' && <OpenHint accent={round.color} />}
        {question.type === 'media' && (
          <MediaBlock question={question} accent={round.color} quizId={quizId} />
        )}
        {question.type === 'placeholder' && <PlaceholderTag question={question} />}
      </div>
    </SlideFrame>
  )
}

function pointsLabel(n: number): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'балл'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'балла'
  return 'баллов'
}

function ABCDOptions({
  question,
  accent
}: {
  question: ABCDQuestion
  accent: string
}): JSX.Element {
  const cols = question.options.length <= 2 ? 1 : 2
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: cols === 1 ? '1fr' : '1fr 1fr',
        gap: '2cqi'
      }}
    >
      {question.options.map((option, i) => (
        <div
          key={i}
          className="flex items-center"
          style={{
            gap: '2cqi',
            padding: '2.5cqi 3cqi',
            borderRadius: '1.5cqi',
            background: 'rgba(0,0,0,0.04)',
            border: '0.2cqi solid currentColor',
            borderColor: 'rgba(0,0,0,0.08)'
          }}
        >
          <span
            className="inline-flex shrink-0 items-center justify-center"
            style={{
              width: '7cqi',
              height: '7cqi',
              borderRadius: '999px',
              background: accent,
              color: '#0a0a0a',
              fontWeight: 700,
              fontSize: '4cqi'
            }}
          >
            {String.fromCharCode(65 + i)}
          </span>
          <span style={{ fontSize: '3.6cqi', lineHeight: 1.2 }}>
            {option || <span style={{ opacity: 0.4 }}>пусто</span>}
          </span>
        </div>
      ))}
    </div>
  )
}

function OpenHint({ accent }: { accent: string }): JSX.Element {
  return (
    <div
      className="self-center"
      style={{
        fontSize: '3cqi',
        opacity: 0.7,
        padding: '1.5cqi 3cqi',
        borderRadius: '999px',
        border: `0.3cqi dashed ${accent}`
      }}
    >
      Пишите ответ на бумаге
    </div>
  )
}

function MediaBlock({
  question,
  accent,
  quizId
}: {
  question: MediaQuestion
  accent: string
  quizId: string
}): JSX.Element {
  const url = mediaUrl(quizId, question.questionMediaPath)
  if (!url) {
    return (
      <div
        className="self-center text-center"
        style={{
          fontSize: '3cqi',
          opacity: 0.5,
          padding: '4cqi',
          border: `0.3cqi dashed ${accent}`,
          borderRadius: '2cqi'
        }}
      >
        Медиафайл не выбран
      </div>
    )
  }
  const ext = question.questionMediaPath?.split('.').pop()?.toLowerCase() ?? ''
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) {
    return (
      <img
        src={url}
        alt=""
        className="self-center"
        style={{ maxHeight: '50cqh', maxWidth: '90cqw', borderRadius: '2cqi' }}
      />
    )
  }
  if (['mp4', 'webm', 'mov', 'mkv'].includes(ext)) {
    return (
      <video
        src={url}
        controls
        className="self-center"
        style={{ maxHeight: '50cqh', maxWidth: '90cqw', borderRadius: '2cqi' }}
      />
    )
  }
  // audio
  return (
    <div
      className="flex items-center self-center"
      style={{
        gap: '3cqi',
        padding: '3cqi 4cqi',
        borderRadius: '2cqi',
        border: `0.3cqi solid ${accent}`,
        background: 'rgba(0,0,0,0.05)'
      }}
    >
      <span style={{ fontSize: '8cqi' }}>🎵</span>
      <audio src={url} controls style={{ width: '40cqw' }} />
    </div>
  )
}

function PlaceholderTag({ question }: { question: PlaceholderQuestion }): JSX.Element {
  // The audience-facing slide intentionally omits the host instruction —
  // it lives in question.instruction and is shown only to the host.
  void question
  return (
    <div
      className="self-center"
      style={{
        fontSize: '3cqi',
        opacity: 0.5,
        padding: '1.5cqi 3cqi'
      }}
    >
      Следуйте указаниям ведущего
    </div>
  )
}

