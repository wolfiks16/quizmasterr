import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Quiz } from '../../shared/types'
import { useUiStore } from '../store/uiStore'

export default function Host(): JSX.Element {
  const { activeQuizId, backToLibrary } = useUiStore()
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!activeQuizId) return
    window.api.quiz
      .load(activeQuizId)
      .then((loaded) => {
        if (loaded === null) setError('Квиз не найден')
        else setQuiz(loaded)
      })
      .catch((err: Error) => setError(err.message))
  }, [activeQuizId])

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-neutral-800 bg-neutral-900/60 px-8 py-4">
        <button
          onClick={backToLibrary}
          className="flex items-center gap-2 rounded-lg border border-neutral-700 px-3 py-2 text-sm text-neutral-200 transition hover:bg-neutral-800"
        >
          <ArrowLeft size={16} /> В библиотеку
        </button>
        <div className="font-display text-2xl tracking-wide">
          {quiz?.title ?? 'Режим ведения'}
        </div>
        <div className="w-32" />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        {error && <div className="text-red-300">{error}</div>}
        {!error && !quiz && <div className="text-neutral-500">Загрузка…</div>}
        {quiz && (
          <>
            <h2 className="font-display text-3xl tracking-wide">Режим ведения скоро</h2>
            <p className="max-w-md text-neutral-400">
              План слайдов, таймер, лидерборд и управление проектором появятся на Этапе 7.
            </p>
          </>
        )}
      </main>
    </div>
  )
}
