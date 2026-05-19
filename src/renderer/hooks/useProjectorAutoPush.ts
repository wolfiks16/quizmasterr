import { useEffect } from 'react'
import { useHostStore } from '../store/hostStore'
import { useProjectorStore } from '../store/projectorStore'

/**
 * Whenever the current slide or the projector status changes, push the
 * active slide to the projector. The renderer-side check (projectorOpen)
 * avoids fire-and-forget calls when the window is not up.
 */
export function useProjectorAutoPush(): void {
  const quiz = useHostStore((s) => s.quiz)
  const slides = useHostStore((s) => s.slides)
  const currentIndex = useHostStore((s) => s.currentIndex)
  const projectorOpen = useProjectorStore((s) => s.isOpen)

  useEffect(() => {
    if (!quiz || !projectorOpen) return
    const slide = slides[currentIndex]
    if (!slide) return
    void window.api.projector.send({ slide, theme: quiz.theme, quizId: quiz.id })
  }, [quiz, slides, currentIndex, projectorOpen])
}
