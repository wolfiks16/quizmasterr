import { ChevronLeft, ChevronRight, Monitor } from 'lucide-react'
import type { Slide } from '../../../shared/slides'
import type { Quiz } from '../../../shared/types'
import { useProjectorStore } from '../../store/projectorStore'
import SlideRenderer from '../slides/SlideRenderer'
import MediaController from './MediaController'
import Timer from './Timer'

interface SlideStageProps {
  quiz: Quiz
  slide: Slide
  currentIndex: number
  totalSlides: number
  onPrev: () => void
  onNext: () => void
}

export default function SlideStage({
  quiz,
  slide,
  currentIndex,
  totalSlides,
  onPrev,
  onNext
}: SlideStageProps): JSX.Element {
  const projectorOpen = useProjectorStore((s) => s.isOpen)
  const hasMedia = slideHasMedia(slide)

  return (
    <div className="flex h-full flex-col gap-4 p-6">
      <div className="overflow-hidden rounded-xl shadow-2xl shadow-black/50">
        <SlideRenderer slide={slide} theme={quiz.theme} quizId={quiz.id} />
      </div>

      <Timer />

      <MediaController hasMedia={hasMedia} />

      <div className="mt-auto flex items-center justify-between gap-4">
        <button
          onClick={onPrev}
          disabled={currentIndex === 0}
          className="flex items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-900/60 px-4 py-3 text-sm text-neutral-200 transition hover:enabled:bg-neutral-800 disabled:opacity-40"
        >
          <ChevronLeft size={18} /> Назад
          <kbd className="ml-1 rounded bg-neutral-800 px-1.5 py-0.5 text-[10px] text-neutral-400">←</kbd>
        </button>

        <div className="flex items-center gap-2 text-xs text-neutral-500">
          {!projectorOpen && (
            <span className="flex items-center gap-1">
              <Monitor size={12} className="opacity-50" />
              Проектор закрыт
            </span>
          )}
        </div>

        <button
          onClick={onNext}
          disabled={currentIndex >= totalSlides - 1}
          className="flex items-center gap-2 rounded-lg bg-sand-400 px-4 py-3 text-sm font-medium text-neutral-900 transition hover:enabled:bg-sand-300 disabled:opacity-40"
        >
          Дальше
          <ChevronRight size={18} />
          <kbd className="ml-1 rounded bg-neutral-800/40 px-1.5 py-0.5 text-[10px] text-neutral-900/70">
            → / Space
          </kbd>
        </button>
      </div>
    </div>
  )
}

function slideHasMedia(slide: Slide): boolean {
  if (slide.kind === 'question' && slide.question.type === 'media') {
    return Boolean(slide.question.questionMediaPath)
  }
  if (slide.kind === 'answer' && slide.question.type === 'media') {
    return Boolean(slide.question.answerMediaPath)
  }
  return false
}
