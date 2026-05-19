import { FolderInput, Plus, Settings } from 'lucide-react'
import { useUiStore } from '../store/uiStore'

export default function Library(): JSX.Element {
  const setPage = useUiStore((s) => s.setPage)

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-neutral-800 bg-neutral-900/60 px-8 py-4 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-sand-400 font-display text-2xl text-neutral-900">
            Q
          </div>
          <h1 className="font-display text-3xl tracking-wide">QuizMaster</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            disabled
            className="flex items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-800/60 px-4 py-2 text-sm text-neutral-300 transition hover:enabled:bg-neutral-800 disabled:opacity-50"
          >
            <FolderInput size={16} /> Импортировать
          </button>
          <button
            disabled
            className="flex items-center gap-2 rounded-lg bg-sand-400 px-4 py-2 text-sm font-medium text-neutral-900 transition hover:enabled:bg-sand-300 disabled:opacity-50"
          >
            <Plus size={16} /> Создать квиз
          </button>
          <button
            onClick={() => setPage('settings')}
            className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-700 text-neutral-300 transition hover:bg-neutral-800"
            aria-label="Настройки"
          >
            <Settings size={16} />
          </button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center p-8">
        <div className="text-center">
          <div className="mx-auto mb-6 grid h-24 w-24 place-items-center rounded-2xl border border-dashed border-neutral-700">
            <Plus size={40} className="text-neutral-500" />
          </div>
          <h2 className="font-display text-3xl tracking-wide">Создайте свой первый квиз</h2>
          <p className="mt-2 max-w-md text-neutral-400">
            Этап 0 завершён — каркас приложения готов. Функциональность появится на следующих этапах.
          </p>
        </div>
      </main>

      <footer className="border-t border-neutral-800 px-8 py-3 text-xs text-neutral-500">
        QuizMaster · офлайн-режим · v0.1.0
      </footer>
    </div>
  )
}
