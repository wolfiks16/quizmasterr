import { FolderInput, Plus, Settings } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import type { QuizSummary } from '../../shared/types'
import { createEmptyQuiz } from '../../shared/quiz'
import ConfirmDialog from '../components/ConfirmDialog'
import QuizCard from '../components/QuizCard'
import { useUiStore } from '../store/uiStore'

export default function Library(): JSX.Element {
  const { openEditor, openHost, setPage } = useUiStore()
  const [quizzes, setQuizzes] = useState<QuizSummary[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<QuizSummary | null>(null)
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async () => {
    if (!window.api?.quiz) {
      setError('Preload не загрузился: window.api недоступен')
      return
    }
    try {
      const list = await window.api.quiz.list()
      setQuizzes(list)
      setError(null)
    } catch (err) {
      setError(`${(err as Error).name}: ${(err as Error).message}`)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const handleCreate = async (): Promise<void> => {
    setBusy(true)
    try {
      const quiz = createEmptyQuiz()
      await window.api.quiz.save(quiz)
      openEditor(quiz.id)
    } catch (err) {
      setError(`Не удалось создать квиз: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  const handleDuplicate = async (id: string): Promise<void> => {
    setBusy(true)
    try {
      await window.api.quiz.duplicate(id)
      await refresh()
    } catch (err) {
      setError(`Не удалось дублировать: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  const handleExport = async (quiz: QuizSummary): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      const result = await window.api.quiz.export(quiz.id)
      if (result) {
        setNotice(
          `Экспортирован «${quiz.title}» (${formatBytes(result.bytes)}, медиа: ${result.mediaCount})`
        )
      }
    } catch (err) {
      setError(`Не удалось экспортировать: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  const handleImport = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      const result = await window.api.quiz.import()
      if (result) {
        await refresh()
        setNotice(
          `Импортирован «${result.summary.title}» (медиа: ${result.mediaCount})`
        )
      }
    } catch (err) {
      setError(`Не удалось импортировать: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  const confirmDelete = async (): Promise<void> => {
    if (!pendingDelete) return
    setBusy(true)
    try {
      await window.api.quiz.delete(pendingDelete.id)
      setPendingDelete(null)
      await refresh()
    } catch (err) {
      setError(`Не удалось удалить: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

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
            onClick={handleImport}
            disabled={busy}
            title="Открыть .qmpack-файл и добавить квиз в библиотеку"
            className="flex items-center gap-2 rounded-lg border border-neutral-700 px-4 py-2 text-sm text-neutral-200 transition hover:enabled:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FolderInput size={16} /> Импортировать
          </button>
          <button
            onClick={handleCreate}
            disabled={busy}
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
          <div className="mb-6 flex items-start justify-between gap-4 rounded-lg border border-red-700/40 bg-red-900/30 px-4 py-3 text-sm text-red-200">
            <span>{error}</span>
            <button
              onClick={() => setError(null)}
              className="shrink-0 text-red-300 hover:text-red-100"
              aria-label="Скрыть"
            >
              ✕
            </button>
          </div>
        )}

        {notice && (
          <div className="mb-6 flex items-start justify-between gap-4 rounded-lg border border-emerald-700/40 bg-emerald-900/20 px-4 py-3 text-sm text-emerald-200">
            <span>{notice}</span>
            <button
              onClick={() => setNotice(null)}
              className="shrink-0 text-emerald-300 hover:text-emerald-100"
              aria-label="Скрыть"
            >
              ✕
            </button>
          </div>
        )}

        {quizzes === null && !error && (
          <div className="text-neutral-500">Загрузка…</div>
        )}

        {quizzes !== null && quizzes.length === 0 && (
          <div className="flex flex-1 items-center justify-center">
            <button
              onClick={handleCreate}
              disabled={busy}
              className="group flex flex-col items-center gap-4 text-center transition disabled:opacity-50"
            >
              <div className="grid h-24 w-24 place-items-center rounded-2xl border border-dashed border-neutral-700 transition group-hover:enabled:border-sand-400 group-hover:enabled:bg-sand-400/5">
                <Plus size={40} className="text-neutral-500 transition group-hover:enabled:text-sand-400" />
              </div>
              <div>
                <div className="font-display text-3xl tracking-wide">Создайте свой первый квиз</div>
                <div className="mt-1 text-sm text-neutral-400">
                  Раунды, вопросы и команды — всё в одном файле.
                </div>
              </div>
            </button>
          </div>
        )}

        {quizzes !== null && quizzes.length > 0 && (
          <>
            <div className="mb-4 text-sm text-neutral-400">
              Квизов в библиотеке: {quizzes.length}
            </div>
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {quizzes.map((q) => (
                <li key={q.id}>
                  <QuizCard
                    quiz={q}
                    onRun={() => openHost(q.id)}
                    onEdit={() => openEditor(q.id)}
                    onDuplicate={() => handleDuplicate(q.id)}
                    onExport={() => handleExport(q)}
                    onDelete={() => setPendingDelete(q)}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
      </main>

      <footer className="border-t border-neutral-800 px-8 py-3 text-xs text-neutral-500">
        QuizMaster · офлайн-режим · v0.1.0
      </footer>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Удалить квиз?"
        message={
          <span>
            Квиз «<span className="font-medium text-neutral-100">{pendingDelete?.title}</span>»
            будет безвозвратно удалён вместе со всеми медиафайлами. Действие нельзя отменить.
          </span>
        }
        confirmLabel="Удалить"
        cancelLabel="Оставить"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} ГБ`
}
