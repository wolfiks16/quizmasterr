import { Undo2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useEditorStore } from '../../store/editorStore'

const UNDO_WINDOW_MS = 7000

/**
 * Floating snackbar that surfaces the editor store's pendingUndo entry and
 * gives the user a few seconds to roll back the last destructive action.
 * Auto-dismisses after UNDO_WINDOW_MS; clicking Отменить restores the
 * entity at its original position via undoLastDelete.
 */
export default function UndoSnackbar(): JSX.Element | null {
  const pendingUndo = useEditorStore((s) => s.pendingUndo)
  const undo = useEditorStore((s) => s.undoLastDelete)
  const dismiss = useEditorStore((s) => s.dismissUndo)
  const [now, setNow] = useState(Date.now())
  const startedAtRef = useRef<number>(0)

  useEffect(() => {
    if (!pendingUndo) return
    startedAtRef.current = Date.now()
    setNow(Date.now())
    const interval = window.setInterval(() => setNow(Date.now()), 200)
    const timeout = window.setTimeout(() => {
      dismiss()
    }, UNDO_WINDOW_MS)
    return () => {
      clearInterval(interval)
      clearTimeout(timeout)
    }
  }, [pendingUndo, dismiss])

  if (!pendingUndo) return null

  const elapsed = now - startedAtRef.current
  const remaining = Math.max(0, UNDO_WINDOW_MS - elapsed)
  const progress = remaining / UNDO_WINDOW_MS

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center">
      <div className="pointer-events-auto relative flex items-center gap-3 overflow-hidden rounded-xl border border-neutral-700 bg-neutral-900/95 px-4 py-3 shadow-2xl backdrop-blur">
        <span className="text-sm text-neutral-100">
          {pendingUndo.label} удалён
        </span>
        <button
          onClick={undo}
          className="flex items-center gap-1.5 rounded-md bg-sand-400 px-3 py-1.5 text-sm font-medium text-neutral-900 transition hover:bg-sand-300"
        >
          <Undo2 size={14} /> Отменить
        </button>
        <button
          onClick={dismiss}
          className="grid h-7 w-7 place-items-center rounded-md text-neutral-500 transition hover:bg-neutral-800 hover:text-neutral-200"
          aria-label="Скрыть"
        >
          <X size={14} />
        </button>
        <span
          className="absolute inset-x-0 bottom-0 h-0.5 bg-sand-400/70 transition-all"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </div>
  )
}
