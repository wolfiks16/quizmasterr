import { useEffect, useState } from 'react'
import type { Question, Round } from '../../../shared/types'
import { useHostStore } from '../../store/hostStore'
import Modal from '../Modal'

interface QuickQuestionEditProps {
  open: boolean
  onClose: () => void
  round: Round
  question: Question
}

/**
 * Minimal mid-game editor for the active question. Lets the host fix a
 * typo, swap the correct answer, or update the hint without leaving Host
 * mode. Saves through hostStore.patchQuestion → which mutates in-memory
 * state and persists quiz.json in the background. The option list and
 * the media file aren't editable here — changing those mid-game is too
 * disruptive; that's still a job for the full editor.
 */
export default function QuickQuestionEdit({
  open,
  onClose,
  round,
  question
}: QuickQuestionEditProps): JSX.Element {
  const patchQuestion = useHostStore((s) => s.patchQuestion)

  // Local draft so the host can cancel without writing. Reset every time
  // the modal opens against a new question.
  const [draft, setDraft] = useState<Question>(question)
  useEffect(() => {
    if (open) setDraft(question)
  }, [open, question])

  const apply = (): void => {
    patchQuestion(round.id, question.id, deriveDiff(question, draft))
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Быстрое редактирование · Раунд ${round.num}`}
      widthClass="max-w-xl"
    >
      <div className="flex flex-col gap-4">
        <FieldRow label="Текст вопроса">
          <textarea
            value={draft.text}
            onChange={(e) => setDraft({ ...draft, text: e.target.value })}
            rows={3}
            className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-base outline-none transition focus:border-sand-400"
          />
        </FieldRow>

        <div className="grid grid-cols-2 gap-3">
          <FieldRow label="Подсказка">
            <input
              value={draft.hint ?? ''}
              onChange={(e) =>
                setDraft({ ...draft, hint: e.target.value || undefined })
              }
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none transition focus:border-sand-400"
            />
          </FieldRow>
          <FieldRow label="Очки">
            <input
              type="number"
              min={0}
              value={draft.points}
              onChange={(e) =>
                setDraft({ ...draft, points: Math.max(0, Number(e.target.value)) })
              }
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none transition focus:border-sand-400"
            />
          </FieldRow>
        </div>

        {draft.type === 'abcd' && (
          <FieldRow label="Правильный вариант" hint="Текст вариантов меняется в полном редакторе">
            <div className="flex flex-col gap-1.5">
              {draft.options.map((opt, i) => {
                const isCorrect = draft.correctIndex === i
                return (
                  <label
                    key={i}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition ${
                      isCorrect
                        ? 'border-emerald-700/50 bg-emerald-900/15 text-emerald-100'
                        : 'border-neutral-800 bg-neutral-900/50 text-neutral-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="quick-correct"
                      checked={isCorrect}
                      onChange={() => setDraft({ ...draft, correctIndex: i })}
                      className="h-4 w-4 accent-emerald-500"
                    />
                    <span className="w-5 font-mono text-neutral-400">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="flex-1 truncate">
                      {opt || <span className="italic text-neutral-500">пусто</span>}
                    </span>
                  </label>
                )
              })}
            </div>
          </FieldRow>
        )}

        {draft.type === 'open' && (
          <FieldRow label="Правильный ответ">
            <input
              value={draft.correctAnswer}
              onChange={(e) => setDraft({ ...draft, correctAnswer: e.target.value })}
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none transition focus:border-sand-400"
            />
          </FieldRow>
        )}

        {draft.type === 'media' && (
          <FieldRow
            label="Ожидаемый ответ"
            hint="Файл медиа меняется в полном редакторе"
          >
            <input
              value={draft.correctAnswer}
              onChange={(e) => setDraft({ ...draft, correctAnswer: e.target.value })}
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none transition focus:border-sand-400"
            />
          </FieldRow>
        )}

        {draft.type === 'placeholder' && (
          <FieldRow label="Инструкция (только для ведущего)">
            <textarea
              value={draft.instruction}
              onChange={(e) => setDraft({ ...draft, instruction: e.target.value })}
              rows={3}
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none transition focus:border-sand-400"
            />
          </FieldRow>
        )}

        <FieldRow label="Факт-разоблачение">
          <textarea
            value={draft.fact ?? ''}
            onChange={(e) =>
              setDraft({ ...draft, fact: e.target.value || undefined })
            }
            rows={2}
            className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none transition focus:border-sand-400"
          />
        </FieldRow>

        <div className="mt-2 flex items-center justify-end gap-2 border-t border-neutral-800 pt-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-neutral-700 px-4 py-2 text-sm text-neutral-300 transition hover:bg-neutral-800"
          >
            Отмена
          </button>
          <button
            onClick={apply}
            className="rounded-lg bg-sand-400 px-4 py-2 text-sm font-medium text-neutral-900 transition hover:bg-sand-300"
          >
            Применить
          </button>
        </div>
      </div>
    </Modal>
  )
}

/**
 * Build a partial patch of only fields that actually changed — the patch
 * goes through Question's union, so untouched fields stay untouched and
 * we don't accidentally rewrite all of them with the form's snapshot.
 */
function deriveDiff(before: Question, after: Question): Partial<Question> {
  const patch: Record<string, unknown> = {}
  for (const key of Object.keys(after) as Array<keyof Question>) {
    if (!shallowEqual(before[key as keyof Question], after[key as keyof Question])) {
      patch[key] = after[key as keyof Question]
    }
  }
  return patch as Partial<Question>
}

function shallowEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false
    return a.every((v, i) => v === b[i])
  }
  return false
}

function FieldRow({
  label,
  hint,
  children
}: {
  label: string
  hint?: string
  children: React.ReactNode
}): JSX.Element {
  return (
    <label className="block">
      <div className="mb-1 text-xs uppercase tracking-widest text-neutral-500">{label}</div>
      {children}
      {hint && <div className="mt-1 text-[11px] text-neutral-500">{hint}</div>}
    </label>
  )
}
