import { useEffect } from 'react'
import Editor from './pages/Editor'
import Host from './pages/Host'
import Library from './pages/Library'
import Settings from './pages/Settings'
import { useProjectorStatusSync } from './store/projectorStore'
import { useSettingsStore } from './store/settingsStore'
import { useUiStore } from './store/uiStore'

export default function App(): JSX.Element {
  const page = useUiStore((s) => s.page)
  const loadSettings = useSettingsStore((s) => s.load)
  useProjectorStatusSync()

  // Load app settings once on mount so any page can read them synchronously.
  useEffect(() => {
    void loadSettings()
  }, [loadSettings])

  return (
    <div className="min-h-screen w-full bg-neutral-950 text-neutral-100">
      {page === 'library' && <Library />}
      {page === 'editor' && <Editor />}
      {page === 'host' && <Host />}
      {page === 'settings' && <Settings />}
    </div>
  )
}
