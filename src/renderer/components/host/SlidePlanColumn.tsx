import { slideId, type Slide } from '../../../shared/slides'
import type { Quiz } from '../../../shared/types'
import SlideRenderer from '../slides/SlideRenderer'

interface SlidePlanColumnProps {
  quiz: Quiz
  slides: Slide[]
  currentIndex: number
  onSelect: (index: number) => void
}

export default function SlidePlanColumn({
  quiz,
  slides,
  currentIndex,
  onSelect
}: SlidePlanColumnProps): JSX.Element {
  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between border-b border-neutral-800 px-4 py-3">
        <span className="text-xs uppercase tracking-widest text-neutral-500">План</span>
        <span className="text-sm text-neutral-400">
          {currentIndex + 1} / {slides.length}
        </span>
      </div>
      <div className="h-1 shrink-0 bg-neutral-900">
        <div
          className="h-full bg-sand-400 transition-all"
          style={{
            width: `${slides.length === 0 ? 0 : ((currentIndex + 1) / slides.length) * 100}%`
          }}
        />
      </div>
      <ul className="flex-1 overflow-y-auto p-2">
        {slides.map((slide, i) => {
          const active = i === currentIndex
          return (
            <li key={slideId(slide)}>
              <button
                onClick={() => onSelect(i)}
                className={`flex w-full items-center gap-2 rounded-md p-1 text-left transition ${
                  active
                    ? 'bg-sand-400/15 ring-1 ring-sand-400'
                    : 'hover:bg-neutral-900/60'
                }`}
              >
                <span
                  className={`w-6 shrink-0 text-right text-xs ${
                    active ? 'text-sand-300' : 'text-neutral-500'
                  }`}
                >
                  {i + 1}
                </span>
                <div className="flex-1 overflow-hidden rounded">
                  <SlideRenderer slide={slide} theme={quiz.theme} quizId={quiz.id} />
                </div>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
