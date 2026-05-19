import { useEffect, useRef } from 'react'
import type { Quiz } from '../../shared/types'
import { useEditorStore } from '../store/editorStore'

/**
 * Watches the editor store for quiz changes and persists them with a debounce.
 * Marks the store status as saving / saved / error so the header can reflect it.
 */
export function useAutosave(delayMs = 1000): void {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const inFlightRef = useRef(false)
  const pendingRef = useRef<Quiz | null>(null)

  const quiz = useEditorStore((s) => s.quiz)
  const saveStatus = useEditorStore((s) => s.saveStatus)
  const markSaving = useEditorStore((s) => s.markSaving)
  const markSaved = useEditorStore((s) => s.markSaved)
  const markSaveError = useEditorStore((s) => s.markSaveError)

  useEffect(() => {
    if (!quiz || saveStatus !== 'dirty') return

    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(async () => {
      if (inFlightRef.current) {
        // Queue the latest snapshot for after the current save completes
        pendingRef.current = useEditorStore.getState().quiz
        return
      }
      await runSave(useEditorStore.getState().quiz)
    }, delayMs)

    return (): void => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quiz, saveStatus, delayMs])

  async function runSave(snapshot: Quiz | null): Promise<void> {
    if (!snapshot) return
    inFlightRef.current = true
    markSaving()
    try {
      await window.api.quiz.save(snapshot)
      markSaved()
    } catch (err) {
      markSaveError((err as Error).message)
    } finally {
      inFlightRef.current = false
      const queued = pendingRef.current
      pendingRef.current = null
      if (queued && queued !== snapshot) {
        // Persist the deferred snapshot without waiting for another debounce tick
        await runSave(queued)
      }
    }
  }
}
