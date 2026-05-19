import { useEffect, useRef } from 'react'
import type { Session } from '../../shared/session'
import { useHostStore } from '../store/hostStore'

/**
 * Persists the current host session to disk with a debounced write. Mirrors
 * the editor's autosave: queues the latest snapshot if a write is already
 * in flight so trailing changes never get dropped.
 */
export function useSessionAutosave(delayMs = 1000): void {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const inFlightRef = useRef(false)
  const pendingRef = useRef<Session | null>(null)

  const quiz = useHostStore((s) => s.quiz)
  const currentIndex = useHostStore((s) => s.currentIndex)
  const scores = useHostStore((s) => s.scores)
  const timer = useHostStore((s) => s.timer)
  const startedAt = useHostStore((s) => s.startedAt)
  const saveStatus = useHostStore((s) => s.saveStatus)
  const markSaving = useHostStore((s) => s.markSaving)
  const markSaved = useHostStore((s) => s.markSaved)
  const markSaveError = useHostStore((s) => s.markSaveError)

  useEffect(() => {
    if (!quiz || saveStatus !== 'dirty') return

    const snapshot: Session = {
      quizId: quiz.id,
      startedAt,
      updatedAt: new Date().toISOString(),
      currentSlideIndex: currentIndex,
      scores,
      timer
    }

    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(async () => {
      if (inFlightRef.current) {
        pendingRef.current = snapshot
        return
      }
      await runSave(snapshot)
    }, delayMs)

    return (): void => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quiz, currentIndex, scores, timer, startedAt, saveStatus, delayMs])

  async function runSave(snapshot: Session): Promise<void> {
    inFlightRef.current = true
    markSaving()
    try {
      await window.api.session.save(snapshot)
      markSaved()
    } catch {
      markSaveError()
    } finally {
      inFlightRef.current = false
      const queued = pendingRef.current
      pendingRef.current = null
      if (queued && queued !== snapshot) await runSave(queued)
    }
  }
}
