import { FileAudio, FileVideo, Image as ImageIcon, Trash2, Upload } from 'lucide-react'
import { useState } from 'react'
import type { MediaKind } from '../../../shared/types'
import { mediaUrl } from '../../lib/mediaUrl'

interface MediaPickerProps {
  quizId: string
  filename?: string
  kinds: MediaKind[]
  /** Called after a file has been picked AND copied into the quiz's media folder. */
  onChange: (filename: string | undefined) => void
}

export default function MediaPicker({
  quizId,
  filename,
  kinds,
  onChange
}: MediaPickerProps): JSX.Element {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handlePick = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      const picked = await window.api.media.pick(kinds)
      if (!picked) return
      const saved = await window.api.media.save(quizId, picked.path)
      onChange(saved)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (filename) {
    return (
      <div className="rounded-lg border border-neutral-800 bg-neutral-900/40 p-3">
        <MediaPreview quizId={quizId} filename={filename} />
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="truncate font-mono text-xs text-neutral-500">{filename}</div>
          <div className="flex gap-2">
            <button
              onClick={handlePick}
              disabled={busy}
              className="flex items-center gap-1 rounded-md border border-neutral-700 px-2 py-1 text-xs text-neutral-300 transition hover:enabled:bg-neutral-800 disabled:opacity-50"
            >
              <Upload size={12} /> Заменить
            </button>
            <button
              onClick={() => onChange(undefined)}
              className="grid h-7 w-7 place-items-center rounded-md border border-neutral-700 text-neutral-400 transition hover:border-red-700/60 hover:bg-red-900/20 hover:text-red-200"
              aria-label="Убрать файл"
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>
        {error && <div className="mt-2 text-xs text-red-300">{error}</div>}
      </div>
    )
  }

  return (
    <div>
      <button
        onClick={handlePick}
        disabled={busy}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-neutral-700 px-4 py-6 text-sm text-neutral-400 transition hover:enabled:border-sand-400 hover:enabled:bg-sand-400/5 hover:enabled:text-sand-300 disabled:opacity-50"
      >
        <KindIcon kinds={kinds} />
        {busy ? 'Копирую…' : `Выбрать ${kindsLabel(kinds)}`}
      </button>
      {error && <div className="mt-2 text-xs text-red-300">{error}</div>}
    </div>
  )
}

function KindIcon({ kinds }: { kinds: MediaKind[] }): JSX.Element {
  if (kinds.includes('image') && kinds.length === 1) return <ImageIcon size={16} />
  if (kinds.includes('video') && kinds.length === 1) return <FileVideo size={16} />
  if (kinds.includes('audio') && kinds.length === 1) return <FileAudio size={16} />
  return <Upload size={16} />
}

function kindsLabel(kinds: MediaKind[]): string {
  if (kinds.length === 1) {
    return { image: 'изображение', audio: 'аудио', video: 'видео' }[kinds[0]!]
  }
  return 'файл'
}

function MediaPreview({
  quizId,
  filename
}: {
  quizId: string
  filename: string
}): JSX.Element {
  const url = mediaUrl(quizId, filename)
  if (!url) return <></>
  const ext = filename.split('.').pop()?.toLowerCase() ?? ''

  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) {
    return (
      <img
        src={url}
        alt={filename}
        className="max-h-48 w-full rounded-md bg-black object-contain"
      />
    )
  }
  if (['mp4', 'webm', 'mov', 'mkv'].includes(ext)) {
    return (
      <video
        src={url}
        controls
        className="max-h-48 w-full rounded-md bg-black"
      />
    )
  }
  if (['mp3', 'm4a', 'wav', 'ogg', 'flac', 'aac'].includes(ext)) {
    return <audio src={url} controls className="w-full" />
  }
  return <div className="text-xs text-neutral-500">Тип файла не распознан</div>
}
