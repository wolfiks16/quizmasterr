import { Plus, Trash2 } from 'lucide-react'
import type { OpenQuestion, Round } from '../../../shared/types'
import { useEditorStore } from '../../store/editorStore'
import Field from './Field'

interface OpenQuestionEditorProps {
  round: Round
  question: OpenQuestion
}

export default function OpenQuestionEditor({
  round,
  question
}: OpenQuestionEditorProps): JSX.Element {
  const { updateQuestion } = useEditorStore()
  const alts = question.acceptableAnswers ?? []

  const setAlt = (i: number, value: string): void => {
    const next = [...alts]
    next[i] = value
    updateQuestion(round.id, question.id, {
      acceptableAnswers: next.length > 0 ? next : undefined
    })
  }
  const removeAlt = (i: number): void => {
    const next = alts.filter((_, idx) => idx !== i)
    updateQuestion(round.id, question.id, {
      acceptableAnswers: next.length > 0 ? next : undefined
    })
  }
  const addAlt = (): void => {
    updateQuestion(round.id, question.id, { acceptableAnswers: [...alts, ''] })
  }

  return (
    <div className="flex flex-col gap-4">
      <Field
        label="Эталонный ответ"
        hint="Покажется на слайде ответа крупно и выделенно"
      >
        <input
          value={question.correctAnswer}
          onChange={(e) =>
            updateQuestion(round.id, question.id, { correctAnswer: e.target.value })
          }
          placeholder="Например, «Кокс-Базар»"
          className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-base outline-none transition focus:border-sand-400"
        />
      </Field>

      <Field
        label="Альтернативные правильные ответы"
        hint="Опечатки, синонимы, транслитерации — всё, что вы зачтёте как правильный"
      >
        <div className="flex flex-col gap-2">
          {alts.map((alt, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                value={alt}
                onChange={(e) => setAlt(i, e.target.value)}
                placeholder={`Вариант ${i + 1}`}
                className="flex-1 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none transition focus:border-sand-400"
              />
              <button
                onClick={() => removeAlt(i)}
                className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-800 text-neutral-500 transition hover:border-red-700/60 hover:bg-red-900/20 hover:text-red-200"
                aria-label="Удалить альтернативу"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          <button
            onClick={addAlt}
            className="flex items-center gap-2 self-start rounded-lg border border-dashed border-neutral-700 px-3 py-1.5 text-sm text-neutral-400 transition hover:border-sand-400 hover:bg-sand-400/5 hover:text-sand-300"
          >
            <Plus size={14} /> Добавить вариант
          </button>
        </div>
      </Field>
    </div>
  )
}
