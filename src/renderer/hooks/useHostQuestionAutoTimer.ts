import { useEffect, useRef } from 'react'
import { useHostStore } from '../store/hostStore'

/**
 * When the host navigates to a question slide:
 *   1. Reset the timer to that round's `secondsPerQuestion` preset (if > 0).
 *   2. If `autoStartDelay` is also > 0, schedule a setTimeout that calls
 *      `startTimer()` after that delay — the host can still hit T earlier
 *      to start it manually; auto-start is a no-op if the timer is already
 *      running by then.
 *
 * Cleanup on slide change cancels any pending auto-start, so navigating
 * away before the delay elapses doesn't fire stray starts later.
 *
 * The very first render is skipped so a restored mid-game session keeps
 * its preserved remaining/running values instead of being clobbered.
 */
export function useHostQuestionAutoTimer(): void {
  const slides = useHostStore((s) => s.slides)
  const currentIndex = useHostStore((s) => s.currentIndex)
  const setTimerTotal = useHostStore((s) => s.setTimerTotal)
  const isFirstRender = useRef(true)
  const slide = slides[currentIndex]

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    if (!slide || slide.kind !== 'question') return

    const preset = slide.round.secondsPerQuestion ?? 0
    const delay = slide.round.autoStartDelay ?? 0
    if (preset <= 0) return

    setTimerTotal(preset)

    if (delay > 0) {
      const id = window.setTimeout(() => {
        useHostStore.getState().startTimer()
      }, delay * 1000)
      return () => clearTimeout(id)
    }
  }, [slide, setTimerTotal])
}
