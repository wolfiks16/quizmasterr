import { useUiStore } from './store/uiStore'
import Library from './pages/Library'

export default function App(): JSX.Element {
  const page = useUiStore((s) => s.page)

  return (
    <div className="min-h-screen w-full bg-neutral-950 text-neutral-100">
      {page === 'library' && <Library />}
      {page === 'editor' && <PlaceholderScreen title="Редактор" />}
      {page === 'host' && <PlaceholderScreen title="Режим ведения" />}
      {page === 'settings' && <PlaceholderScreen title="Настройки" />}
    </div>
  )
}

function PlaceholderScreen({ title }: { title: string }): JSX.Element {
  const setPage = useUiStore((s) => s.setPage)
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-6">
      <h1 className="font-display text-5xl tracking-wide">{title}</h1>
      <p className="text-neutral-400">Этот экран появится на следующих этапах.</p>
      <button
        onClick={() => setPage('library')}
        className="rounded-lg bg-sand-400 px-6 py-2 font-medium text-neutral-900 transition hover:bg-sand-300"
      >
        ← В библиотеку
      </button>
    </div>
  )
}
