import { useEffect, useRef } from 'react'
import type { SessionTimer } from '../../shared/session'
import { useHostStore } from '../store/hostStore'
import { useProjectorStore } from '../store/projectorStore'

/**
 * Push host timer snapshots to the projector — but only on meaningful
 * changes, not on every 1Hz tick. The projector ticks its own display
 * locally using `deadlineAt`, so it stays in sync without per-second IPC.
 *
 * Meaningful = first run after projector opens, total changed (user picked
 * a different preset / typed a new duration), running flipped (start /
 * pause / hit-zero), or remaining changed in a non-tick way (reset).
 */
export function useHostTimerProjectorSync(): void {
  const timer = useHostStore((s) => s.timer)
  const projectorOpen = useProjectorStore((s) => s.isOpen)
  const prevRef = useRef<SessionTimer | null>(null)
  const lastSeenProjectorOpen = useRef(false)

  useEffect(() => {
    if (!projectorOpen) {
      lastSeenProjectorOpen.current = false
      return
    }
    const wasClosed = !lastSeenProjectorOpen.current
    lastSeenProjectorOpen.current = true

    const prev = prevRef.current
    const isInitial = prev === null
    const totalChanged = !isInitial && prev!.total !== timer.total
    const runningFlipped = !isInitial && prev!.running !== timer.running
    // Natural 1Hz tick: prev running, still running, remaining went down by 1.
    const naturalTick =
      !isInitial &&
      prev!.running &&
      timer.running &&
      prev!.remaining === timer.remaining + 1
    const remainingJumped =
      !isInitial && !naturalTick && prev!.remaining !== timer.remaining

    if (isInitial || wasClosed || totalChanged || runningFlipped || remainingJumped) {
      const deadlineAt = timer.running ? Date.now() + timer.remaining * 1000 : null
      void window.api.projector.sendTimer({
        total: timer.total,
        remaining: timer.remaining,
        running: timer.running,
        deadlineAt
      })
    }

    prevRef.current = timer
  }, [timer, projectorOpen])
}
