import type { Quiz, Round } from '../../../shared/types'

interface SlidesPreviewListProps {
  quiz: Quiz
}

type SlideKind =
  | { kind: 'round-intro'; roundId: string }
  | { kind: 'round-rules'; roundId: string }
  | { kind: 'question'; roundId: string; questionId: string; questionIndex: number }
  | { kind: 'round-repeat'; roundId: string }
  | { kind: 'round-collect'; roundId: string }
  | { kind: 'answer'; roundId: string; questionId: string; questionIndex: number }
  | { kind: 'round-end'; roundId: string }
  | { kind: 'final' }

function expandRound(round: Round): SlideKind[] {
  const slides: SlideKind[] = [
    { kind: 'round-intro', roundId: round.id },
    { kind: 'round-rules', roundId: round.id }
  ]
  round.questions.forEach((q, i) => {
    slides.push({ kind: 'question', roundId: round.id, questionId: q.id, questionIndex: i })
  })
  if (round.showRepeatBlock) {
    slides.push({ kind: 'round-repeat', roundId: round.id })
  }
  slides.push({ kind: 'round-collect', roundId: round.id })
  round.questions.forEach((q, i) => {
    slides.push({ kind: 'answer', roundId: round.id, questionId: q.id, questionIndex: i })
  })
  slides.push({ kind: 'round-end', roundId: round.id })
  return slides
}

export default function SlidesPreviewList({ quiz }: SlidesPreviewListProps): JSX.Element {
  const slides: SlideKind[] = [
    ...quiz.rounds.flatMap(expandRound),
    { kind: 'final' }
  ]

  return (
    <div className="flex flex-col gap-1">
      <div className="mb-2 text-xs uppercase tracking-widest text-neutral-500">
        План слайдов ({slides.length})
      </div>
      {slides.length === 0 && (
        <div className="text-sm text-neutral-500">Появятся, когда добавите раунды.</div>
      )}
      {slides.map((s, i) => (
        <SlideThumb key={i} slide={s} quiz={quiz} num={i + 1} />
      ))}
      <div className="mt-3 text-xs text-neutral-600">
        Полноценные превью слайдов появятся на Этапе 5.
      </div>
    </div>
  )
}

interface SlideThumbProps {
  slide: SlideKind
  quiz: Quiz
  num: number
}

function SlideThumb({ slide, quiz, num }: SlideThumbProps): JSX.Element {
  const round =
    slide.kind !== 'final' ? quiz.rounds.find((r) => r.id === slide.roundId) : undefined
  const accent = round?.color ?? '#525252'
  const label = slideLabel(slide, round)

  return (
    <div className="flex items-center gap-2 rounded-md border border-neutral-800 bg-neutral-900/40 px-2 py-1.5 text-xs">
      <span className="w-6 text-right font-mono text-neutral-500">{num}</span>
      <span className="h-3 w-1 rounded-full" style={{ background: accent }} />
      <span className="truncate text-neutral-300">{label}</span>
    </div>
  )
}

function slideLabel(slide: SlideKind, round?: Round): string {
  switch (slide.kind) {
    case 'round-intro':
      return `Заставка · ${round?.title || `Раунд ${round?.num}`}`
    case 'round-rules':
      return 'Правила раунда'
    case 'question':
      return `Вопрос ${slide.questionIndex + 1}`
    case 'round-repeat':
      return 'Повтор вопросов'
    case 'round-collect':
      return 'Сбор ответов'
    case 'answer':
      return `Ответ на вопрос ${slide.questionIndex + 1}`
    case 'round-end':
      return 'Итоги раунда'
    case 'final':
      return 'Финальный экран'
  }
}
