import { Monitor } from 'lucide-react'
import { useState } from 'react'
import { expandQuizToSlides, slideId, type Slide } from '../../../shared/slides'
import type { Quiz } from '../../../shared/types'
import { useProjectorStore } from '../../store/projectorStore'
import Modal from '../Modal'
import SlideRenderer from '../slides/SlideRenderer'

interface SlidesPreviewListProps {
  quiz: Quiz
}

export default function SlidesPreviewList({ quiz }: SlidesPreviewListProps): JSX.Element {
  const slides = expandQuizToSlides(quiz)
  const [enlarged, setEnlarged] = useState<Slide | null>(null)
  const projectorOpen = useProjectorStore((s) => s.isOpen)

  const sendToProjector = (slide: Slide): void => {
    void window.api.projector.send({ slide, theme: quiz.theme, quizId: quiz.id })
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="mb-1 flex items-center justify-between text-xs text-neutral-500">
        <span className="uppercase tracking-widest">План слайдов</span>
        <span>{slides.length}</span>
      </div>

      {slides.length === 0 && (
        <div className="text-sm text-neutral-500">Появятся, когда добавите раунды.</div>
      )}

      {slides.map((slide, i) => (
        <button
          key={slideId(slide)}
          onClick={() => setEnlarged(slide)}
          className="group flex items-stretch gap-2 rounded-md border border-neutral-800 bg-neutral-900/30 p-1 text-left transition hover:border-neutral-700 hover:bg-neutral-900"
        >
          <div className="flex w-7 flex-col items-center justify-center text-xs text-neutral-500">
            {i + 1}
          </div>
          <div className="flex-1 overflow-hidden rounded">
            <SlideRenderer slide={slide} theme={quiz.theme} quizId={quiz.id} />
          </div>
        </button>
      ))}

      <Modal
        open={enlarged !== null}
        onClose={() => setEnlarged(null)}
        title={enlarged ? slideTitle(enlarged) : ''}
        widthClass="max-w-5xl"
      >
        {enlarged && (
          <>
            <div className="overflow-hidden rounded-xl">
              <SlideRenderer slide={enlarged} theme={quiz.theme} quizId={quiz.id} />
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => sendToProjector(enlarged)}
                disabled={!projectorOpen}
                title={
                  projectorOpen
                    ? 'Показать этот слайд на проекторе'
                    : 'Откройте проектор кнопкой в шапке'
                }
                className="flex items-center gap-2 rounded-lg bg-sand-400 px-4 py-2 text-sm font-medium text-neutral-900 transition hover:enabled:bg-sand-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Monitor size={14} /> Показать на проекторе
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}

function slideTitle(slide: Slide): string {
  switch (slide.kind) {
    case 'round-intro':
      return `Заставка · ${slide.round.title || `Раунд ${slide.round.num}`}`
    case 'round-rules':
      return `Правила · ${slide.round.title || `Раунд ${slide.round.num}`}`
    case 'question':
      return `Вопрос ${slide.questionIndex + 1} · Раунд ${slide.round.num}`
    case 'round-repeat':
      return `Повтор вопросов · Раунд ${slide.round.num}`
    case 'round-collect':
      return `Сбор ответов · Раунд ${slide.round.num}`
    case 'answer':
      return `Ответ ${slide.questionIndex + 1} · Раунд ${slide.round.num}`
    case 'round-end':
      return `Итоги · Раунд ${slide.round.num}`
    case 'leaderboard':
      return 'Лидерборд'
    case 'final':
      return 'Финал'
  }
}
