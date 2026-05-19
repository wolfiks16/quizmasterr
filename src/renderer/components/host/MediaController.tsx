import { Pause, Play, Square } from 'lucide-react'
import { useState } from 'react'
import type { MediaAction } from '../../../shared/types'
import { useProjectorStore } from '../../store/projectorStore'

interface MediaControllerProps {
  /** True only when the current slide has audio/video on the projector. */
  hasMedia: boolean
}

export default function MediaController({ hasMedia }: MediaControllerProps): JSX.Element {
  const projectorOpen = useProjectorStore((s) => s.isOpen)
  const [busy, setBusy] = useState<MediaAction | null>(null)

  const send = async (action: MediaAction): Promise<void> => {
    setBusy(action)
    try {
      await window.api.projector.mediaControl(action)
    } finally {
      setBusy(null)
    }
  }

  const enabled = hasMedia && projectorOpen
  const tooltip = !hasMedia
    ? 'На этом слайде нет медиа'
    : !projectorOpen
      ? 'Откройте проектор'
      : ''

  return (
    <div
      className="flex items-center justify-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900/40 p-2"
      title={tooltip}
    >
      <button
        onClick={() => send('play')}
        disabled={!enabled || busy !== null}
        className="flex items-center gap-2 rounded-lg bg-sand-400 px-3 py-1.5 text-sm font-medium text-neutral-900 transition hover:enabled:bg-sand-300 disabled:opacity-40"
        title="Воспроизвести (M)"
      >
        <Play size={14} /> Play
      </button>
      <button
        onClick={() => send('pause')}
        disabled={!enabled || busy !== null}
        className="flex items-center gap-2 rounded-lg border border-neutral-700 px-3 py-1.5 text-sm text-neutral-200 transition hover:enabled:bg-neutral-800 disabled:opacity-40"
      >
        <Pause size={14} /> Pause
      </button>
      <button
        onClick={() => send('stop')}
        disabled={!enabled || busy !== null}
        className="flex items-center gap-2 rounded-lg border border-neutral-700 px-3 py-1.5 text-sm text-neutral-200 transition hover:enabled:bg-neutral-800 disabled:opacity-40"
      >
        <Square size={14} /> Stop
      </button>
    </div>
  )
}
