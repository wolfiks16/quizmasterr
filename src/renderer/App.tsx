import Editor from './pages/Editor'
import Host from './pages/Host'
import Library from './pages/Library'
import { useProjectorStatusSync } from './store/projectorStore'
import { useUiStore } from './store/uiStore'

export default function App(): JSX.Element {
  const page = useUiStore((s) => s.page)
  const backToLibrary = useUiStore((s) => s.backToLibrary)
  useProjectorStatusSync()

  return (
    <div className="min-h-screen w-full bg-neutral-950 text-neutral-100">
      {page === 'library' && <Library />}
      {page === 'editor' && <Editor />}
      {page === 'host' && <Host />}
      {page === 'settings' && (
        <PlaceholderScreen title="Настройки" onBack={backToLibrary} />
      )}
    </div>
  )
}

interface PlaceholderProps {
  title: string
  onBack: () => void
}

function PlaceholderScreen({ title, onBack }: PlaceholderProps): JSX.Element {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-6">
      <h1 className="font-display text-5xl tracking-wide">{title}</h1>
      <p className="text-neutral-400">Этот экран появится на следующих этапах.</p>
      <button
        onClick={onBack}
        className="rounded-lg bg-sand-400 px-6 py-2 font-medium text-neutral-900 transition hover:bg-sand-300"
      >
        ← В библиотеку
      </button>
    </div>
  )
}
