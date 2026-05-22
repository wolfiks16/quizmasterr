import { Plus, Trash2 } from 'lucide-react'
import type { Round } from '../../../shared/types'
import { useEditorStore } from '../../store/editorStore'
import Field from './Field'

interface RoundEditorProps {
  round: Round
}

export default function RoundEditor({ round }: RoundEditorProps): JSX.Element {
  const { updateRound, deleteRound } = useEditorStore()

  const setRules = (rules: string[]): void => updateRound(round.id, { rules })

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 py-2">
      <div className="flex items-center justify-between">
        <div className="text-sm uppercase tracking-widest text-neutral-500">
          Раунд {round.num}
        </div>
        <button
          onClick={() => {
            if (confirm(`Удалить раунд «${round.title || 'без названия'}»?`)) {
              deleteRound(round.id)
            }
          }}
          className="flex items-center gap-2 rounded-lg border border-neutral-700 px-3 py-1.5 text-sm text-neutral-400 transition hover:border-red-700/60 hover:bg-red-900/30 hover:text-red-200"
        >
          <Trash2 size={14} /> Удалить раунд
        </button>
      </div>

      <Field label="Название">
        <input
          value={round.title}
          onChange={(e) => updateRound(round.id, { title: e.target.value })}
          placeholder="Например, «Разминка на пляже»"
          className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-base text-neutral-100 outline-none transition focus:border-sand-400"
        />
      </Field>

      <div className="grid grid-cols-3 gap-4">
        <Field label="Эмодзи">
          <input
            value={round.emoji ?? ''}
            onChange={(e) =>
              updateRound(round.id, { emoji: e.target.value || undefined })
            }
            maxLength={4}
            placeholder="☀️"
            className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-center text-xl outline-none transition focus:border-sand-400"
          />
        </Field>

        <Field label="Цвет раунда">
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={round.color}
              onChange={(e) => updateRound(round.id, { color: e.target.value })}
              className="h-10 w-12 cursor-pointer rounded-lg border border-neutral-800 bg-neutral-900"
            />
            <input
              value={round.color}
              onChange={(e) => updateRound(round.id, { color: e.target.value })}
              className="flex-1 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 font-mono text-sm outline-none transition focus:border-sand-400"
            />
          </div>
        </Field>

        <Field label="Очки за вопрос">
          <input
            type="number"
            min={0}
            value={round.pointsPerQuestion}
            onChange={(e) =>
              updateRound(round.id, { pointsPerQuestion: Math.max(0, Number(e.target.value)) })
            }
            className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-base outline-none transition focus:border-sand-400"
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field
          label="Время на вопрос (сек)"
          hint="0 = таймер не выставляется автоматически"
        >
          <input
            type="number"
            min={0}
            value={round.secondsPerQuestion ?? 0}
            onChange={(e) =>
              updateRound(round.id, {
                secondsPerQuestion: Math.max(0, Number(e.target.value))
              })
            }
            className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-base outline-none transition focus:border-sand-400"
          />
        </Field>

        <Field
          label="Автозапуск через (сек)"
          hint="После показа слайда; 0 = только вручную"
        >
          <input
            type="number"
            min={0}
            value={round.autoStartDelay ?? 0}
            disabled={(round.secondsPerQuestion ?? 0) === 0}
            onChange={(e) =>
              updateRound(round.id, {
                autoStartDelay: Math.max(0, Number(e.target.value))
              })
            }
            className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-base outline-none transition focus:border-sand-400 disabled:cursor-not-allowed disabled:opacity-40"
          />
        </Field>
      </div>

      <Field label="Описание (необязательно)">
        <textarea
          value={round.description ?? ''}
          onChange={(e) =>
            updateRound(round.id, { description: e.target.value || undefined })
          }
          placeholder="Короткое пояснение для ведущего"
          rows={2}
          className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none transition focus:border-sand-400"
        />
      </Field>

      <Field
        label="Правила раунда"
        hint="Будут показаны на слайде правил перед началом раунда"
      >
        <RulesEditor rules={round.rules} onChange={setRules} />
      </Field>

      <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-900/40 px-4 py-3">
        <input
          type="checkbox"
          checked={round.showRepeatBlock}
          onChange={(e) => updateRound(round.id, { showRepeatBlock: e.target.checked })}
          className="h-4 w-4 accent-sand-400"
        />
        <div>
          <div className="text-sm text-neutral-200">Показывать блок повтора вопросов</div>
          <div className="text-xs text-neutral-500">
            Дополнительный слайд после всех вопросов — ведущий зачитывает их ещё раз
          </div>
        </div>
      </label>
    </div>
  )
}

interface RulesEditorProps {
  rules: string[]
  onChange: (rules: string[]) => void
}

function RulesEditor({ rules, onChange }: RulesEditorProps): JSX.Element {
  const update = (index: number, value: string): void => {
    const next = [...rules]
    next[index] = value
    onChange(next)
  }
  const remove = (index: number): void => {
    onChange(rules.filter((_, i) => i !== index))
  }
  const add = (): void => onChange([...rules, ''])

  return (
    <div className="flex flex-col gap-2">
      {rules.map((rule, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-5 text-right text-sm text-neutral-500">{i + 1}.</span>
          <input
            value={rule}
            onChange={(e) => update(i, e.target.value)}
            placeholder="Например, «На обдумывание — 30 секунд»"
            className="flex-1 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none transition focus:border-sand-400"
          />
          <button
            onClick={() => remove(i)}
            className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-800 text-neutral-500 transition hover:border-red-700/60 hover:bg-red-900/20 hover:text-red-200"
            aria-label="Удалить правило"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <button
        onClick={add}
        className="flex items-center gap-2 self-start rounded-lg border border-dashed border-neutral-700 px-3 py-1.5 text-sm text-neutral-400 transition hover:border-sand-400 hover:bg-sand-400/5 hover:text-sand-300"
      >
        <Plus size={14} /> Добавить правило
      </button>
    </div>
  )
}
