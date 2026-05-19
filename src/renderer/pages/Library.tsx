import { FolderInput, Plus, Settings } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { QuizSummary } from '../../shared/types'
import { useUiStore } from '../store/uiStore'

export default function Library(): JSX.Element {
  const setPage = useUiStore((s) => s.setPage)
  const [quizzes, setQuizzes] = useState<QuizSummary[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!window.api?.quiz) {
      setError('Preload не загрузился: window.api недоступен')
      return
    }
    window.api.quiz
      .list()
      .then(setQuizzes)
      .catch((err: Error) => setError(`${err.name}: ${err.message}`))
  }, [])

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

      <main className="flex flex-1 flex-col p-8">
        {error && (
          <div className="mb-6 rounded-lg border border-red-700/40 bg-red-900/30 px-4 py-3 text-sm text-red-200">
            Ошибка загрузки списка: {error}
          </div>
        )}

        {quizzes === null && !error && (
          <div className="text-neutral-500">Загрузка…</div>
        )}

        {quizzes !== null && quizzes.length === 0 && (
          <div className="flex flex-1 items-center justify-center">
            <div className="text-center">
              <div className="mx-auto mb-6 grid h-24 w-24 place-items-center rounded-2xl border border-dashed border-neutral-700">
                <Plus size={40} className="text-neutral-500" />
              </div>
              <h2 className="font-display text-3xl tracking-wide">Создайте свой первый квиз</h2>
              <p className="mt-2 max-w-md text-neutral-400">
                Сетка квизов появится здесь, как только вы создадите хотя бы один.
              </p>
            </div>
          </div>
        )}

        {quizzes !== null && quizzes.length > 0 && (
          <div>
            <div className="mb-4 text-sm text-neutral-400">
              Найдено квизов: {quizzes.length}
            </div>
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {quizzes.map((q) => (
                <li
                  key={q.id}
                  className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-5"
                >
                  <div
                    className="mb-3 h-1 w-12 rounded-full"
                    style={{ background: q.themeAccent }}
                  />
                  <div className="font-display text-xl">{q.title}</div>
                  {q.description && (
                    <p className="mt-1 text-sm text-neutral-400">{q.description}</p>
                  )}
                  <div className="mt-3 text-xs text-neutral-500">
                    {q.roundCount} раундов · {q.questionCount} вопросов
                  </div>
                  <div className="mt-1 text-xs text-neutral-600">
                    Обновлён {new Date(q.updatedAt).toLocaleString('ru-RU')}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>

      <footer className="border-t border-neutral-800 px-8 py-3 text-xs text-neutral-500">
        QuizMaster · офлайн-режим · v0.1.0
      </footer>
    </div>
  )
}
