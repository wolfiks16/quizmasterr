import { useEffect } from 'react'
import { useHostStore } from '../store/hostStore'

/**
 * Drives the host timer: ticks once a second while running. Cleanup cancels
 * the interval, so navigating away from Host stops the clock.
 */
export function useHostTimerTick(): void {
  const running = useHostStore((s) => s.timer.running)
  const tick = useHostStore((s) => s.tickTimer)

  useEffect(() => {
    if (!running) return
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [running, tick])
}
