import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react'
import type { Question, QuestionType, Round } from '../../../shared/types'
import { useEditorStore } from '../../store/editorStore'
import Field from './Field'
import MediaQuestionEditor from './MediaQuestionEditor'
import OpenQuestionEditor from './OpenQuestionEditor'
import PlaceholderQuestionEditor from './PlaceholderQuestionEditor'

interface QuestionEditorProps {
  round: Round
  question: Question
  index: number
  quizId: string
}

const TYPE_LABELS: Record<QuestionType, string> = {
  abcd: 'ABCD',
  open: 'Открытый',
  media: 'Медиа',
  placeholder: 'Плейсхолдер'
}

const TYPE_DESCRIPTIONS: Record<QuestionType, string> = {
  abcd: 'Один правильный вариант из нескольких',
  open: 'Команды пишут текстовый ответ',
  media: 'Показывается медиа (картинка, видео или аудио)',
  placeholder: 'Особый сценарий — инструкция только для ведущего'
}

export default function QuestionEditor({
  round,
  question,
  index,
  quizId
}: QuestionEditorProps): JSX.Element {
  const {
    updateQuestion,
    deleteQuestion,
    moveQuestion,
    changeQuestionType
  } = useEditorStore()

  const isFirst = index === 0
  const isLast = index === round.questions.length - 1

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 py-2">
      <div className="flex items-center justify-between">
        <div className="text-sm uppercase tracking-widest text-neutral-500">
          Раунд {round.num} · Вопрос {index + 1} из {round.questions.length}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => moveQuestion(round.id, question.id, -1)}
            disabled={isFirst}
            className="grid h-8 w-8 place-items-center rounded-lg border border-neutral-800 text-neutral-400 transition hover:enabled:bg-neutral-800 hover:enabled:text-neutral-100 disabled:opacity-40"
            aria-label="Переместить выше"
          >
            <ChevronUp size={14} />
          </button>
          <button
            onClick={() => moveQuestion(round.id, question.id, 1)}
            disabled={isLast}
            className="grid h-8 w-8 place-items-center rounded-lg border border-neutral-800 text-neutral-400 transition hover:enabled:bg-neutral-800 hover:enabled:text-neutral-100 disabled:opacity-40"
            aria-label="Переместить ниже"
          >
            <ChevronDown size={14} />
          </button>
          <button
            onClick={() => {
              if (confirm('Удалить вопрос?')) {
                deleteQuestion(round.id, question.id)
              }
            }}
            className="flex items-center gap-2 rounded-lg border border-neutral-700 px-3 py-1.5 text-sm text-neutral-400 transition hover:border-red-700/60 hover:bg-red-900/30 hover:text-red-200"
          >
            <Trash2 size={14} /> Удалить
          </button>
        </div>
      </div>

      <Field label="Тип вопроса">
        <div className="grid grid-cols-4 gap-2">
          {(Object.keys(TYPE_LABELS) as QuestionType[]).map((t) => {
            const active = question.type === t
            return (
              <button
                key={t}
                onClick={() => changeQuestionType(round.id, question.id, t)}
                className={`rounded-lg border px-3 py-2.5 text-left transition ${
                  active
                    ? 'border-sand-400 bg-sand-400/10 text-sand-200'
                    : 'border-neutral-800 bg-neutral-900/50 text-neutral-300 hover:border-neutral-700'
                }`}
              >
                <div className="text-sm font-medium">{TYPE_LABELS[t]}</div>
                <div className="mt-0.5 text-xs text-neutral-500">{TYPE_DESCRIPTIONS[t]}</div>
              </button>
            )
          })}
        </div>
      </Field>

      <Field label="Текст вопроса">
        <textarea
          value={question.text}
          onChange={(e) => updateQuestion(round.id, question.id, { text: e.target.value })}
          rows={3}
          placeholder="Сформулируйте вопрос так, как ведущий зачитает в микрофон"
          className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-base outline-none transition focus:border-sand-400"
        />
      </Field>

      {question.type === 'abcd' && <ABCDFields round={round} question={question} />}
      {question.type === 'open' && (
        <OpenQuestionEditor round={round} question={question} />
      )}
      {question.type === 'media' && (
        <MediaQuestionEditor round={round} question={question} quizId={quizId} />
      )}
      {question.type === 'placeholder' && (
        <PlaceholderQuestionEditor round={round} question={question} />
      )}

      <div className="grid grid-cols-3 gap-4">
        <Field label="Подсказка (эмодзи, жанр, эпоха)">
          <input
            value={question.hint ?? ''}
            onChange={(e) =>
              updateQuestion(round.id, question.id, { hint: e.target.value || undefined })
            }
            placeholder="🎬 / 80-е / СССР"
            className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none transition focus:border-sand-400"
          />
        </Field>

        <Field label="Очки">
          <input
            type="number"
            min={0}
            value={question.points}
            onChange={(e) =>
              updateQuestion(round.id, question.id, {
                points: Math.max(0, Number(e.target.value))
              })
            }
            className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-base outline-none transition focus:border-sand-400"
          />
        </Field>

        <Field
          label="Время (сек)"
          hint={
            round.secondsPerQuestion && round.secondsPerQuestion > 0
              ? `0 = ${round.secondsPerQuestion}с из раунда`
              : '0 = таймер не выставляется'
          }
        >
          <input
            type="number"
            min={0}
            value={question.seconds ?? 0}
            onChange={(e) =>
              updateQuestion(round.id, question.id, {
                seconds: Math.max(0, Number(e.target.value)) || undefined
              })
            }
            className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-base outline-none transition focus:border-sand-400"
          />
        </Field>
      </div>

      <Field
        label="Факт-разоблачение"
        hint="Покажется на слайде ответа — короткая интересная подробность"
      >
        <textarea
          value={question.fact ?? ''}
          onChange={(e) =>
            updateQuestion(round.id, question.id, { fact: e.target.value || undefined })
          }
          rows={2}
          placeholder="Например, «Никосия — единственная разделённая столица Европы»"
          className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none transition focus:border-sand-400"
        />
      </Field>
    </div>
  )
}

interface ABCDFieldsProps {
  round: Round
  question: Extract<Question, { type: 'abcd' }>
}

function ABCDFields({ round, question }: ABCDFieldsProps): JSX.Element {
  const { updateQuestion } = useEditorStore()

  const setOption = (i: number, value: string): void => {
    const options = [...question.options]
    options[i] = value
    updateQuestion(round.id, question.id, { options })
  }

  const removeOption = (i: number): void => {
    if (question.options.length <= 2) return
    const options = question.options.filter((_, idx) => idx !== i)
    let correctIndex = question.correctIndex
    if (correctIndex === i) correctIndex = 0
    else if (correctIndex > i) correctIndex -= 1
    updateQuestion(round.id, question.id, { options, correctIndex })
  }

  const addOption = (): void => {
    if (question.options.length >= 6) return
    updateQuestion(round.id, question.id, {
      options: [...question.options, '']
    })
  }

  return (
    <Field
      label="Варианты ответа"
      hint="Минимум 2, максимум 6. Отметьте радиокнопкой правильный."
    >
      <div className="flex flex-col gap-2">
        {question.options.map((option, i) => {
          const isCorrect = question.correctIndex === i
          return (
            <div
              key={i}
              className={`flex items-center gap-3 rounded-lg border px-3 py-2 transition ${
                isCorrect
                  ? 'border-emerald-700/50 bg-emerald-900/15'
                  : 'border-neutral-800 bg-neutral-900'
              }`}
            >
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name={`correct-${question.id}`}
                  checked={isCorrect}
                  onChange={() => updateQuestion(round.id, question.id, { correctIndex: i })}
                  className="h-4 w-4 accent-emerald-500"
                />
                <span className="w-5 font-mono text-sm text-neutral-400">
                  {String.fromCharCode(65 + i)}
                </span>
              </label>
              <input
                value={option}
                onChange={(e) => setOption(i, e.target.value)}
                placeholder={`Вариант ${String.fromCharCode(65 + i)}`}
                className="flex-1 bg-transparent text-sm text-neutral-100 outline-none placeholder:text-neutral-600"
              />
              {question.options.length > 2 && (
                <button
                  onClick={() => removeOption(i)}
                  className="grid h-7 w-7 place-items-center rounded text-neutral-500 transition hover:bg-red-900/30 hover:text-red-200"
                  aria-label="Удалить вариант"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          )
        })}
        {question.options.length < 6 && (
          <button
            onClick={addOption}
            className="flex items-center gap-2 self-start rounded-lg border border-dashed border-neutral-700 px-3 py-1.5 text-sm text-neutral-400 transition hover:border-sand-400 hover:bg-sand-400/5 hover:text-sand-300"
          >
            <Plus size={14} /> Добавить вариант
          </button>
        )}
      </div>
    </Field>
  )
}
