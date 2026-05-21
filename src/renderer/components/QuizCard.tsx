import { Copy, Download, Pencil, Play, Trash2 } from 'lucide-react'
import type { QuizSummary } from '../../shared/types'

interface QuizCardProps {
  quiz: QuizSummary
  onRun: () => void
  onEdit: () => void
  onDuplicate: () => void
  onExport: () => void
  onDelete: () => void
}

export default function QuizCard({
  quiz,
  onRun,
  onEdit,
  onDuplicate,
  onExport,
  onDelete
}: QuizCardProps): JSX.Element {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900/50 transition hover:border-neutral-700 hover:bg-neutral-900">
      <button
        onClick={onEdit}
        className="block w-full p-5 text-left"
        aria-label={`Открыть квиз ${quiz.title}`}
      >
        <div
          className="mb-3 h-1 w-12 rounded-full"
          style={{ background: quiz.themeAccent }}
        />
        <div className="font-display text-xl text-neutral-100">{quiz.title}</div>
        {quiz.description && (
          <p className="mt-1 line-clamp-2 text-sm text-neutral-400">{quiz.description}</p>
        )}
        <div className="mt-3 text-xs text-neutral-500">
          {quiz.roundCount} раундов · {quiz.questionCount} вопросов
        </div>
        <div className="mt-1 text-xs text-neutral-600">
          Обновлён {new Date(quiz.updatedAt).toLocaleString('ru-RU')}
        </div>
      </button>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-neutral-900/95 px-5 py-3 backdrop-blur transition group-hover:pointer-events-auto group-hover:translate-y-0">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={onRun}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-sand-400 px-3 py-2 text-sm font-medium text-neutral-900 transition hover:bg-sand-300"
          >
            <Play size={14} /> Запустить
          </button>
          <CardIconButton onClick={onEdit} label="Редактировать">
            <Pencil size={16} />
          </CardIconButton>
          <CardIconButton onClick={onDuplicate} label="Дублировать">
            <Copy size={16} />
          </CardIconButton>
          <CardIconButton onClick={onExport} label="Экспортировать">
            <Download size={16} />
          </CardIconButton>
          <CardIconButton onClick={onDelete} label="Удалить" danger>
            <Trash2 size={16} />
          </CardIconButton>
        </div>
      </div>
    </div>
  )
}

interface CardIconButtonProps {
  onClick?: () => void
  label: string
  disabled?: boolean
  danger?: boolean
  children: JSX.Element
}

function CardIconButton({
  onClick,
  label,
  disabled,
  danger,
  children
}: CardIconButtonProps): JSX.Element {
  const base = 'grid h-9 w-9 place-items-center rounded-lg border transition'
  const enabled = danger
    ? 'border-neutral-700 text-neutral-300 hover:border-red-700/60 hover:bg-red-900/30 hover:text-red-200'
    : 'border-neutral-700 text-neutral-300 hover:bg-neutral-800 hover:text-neutral-100'
  const disabledStyle = 'border-neutral-800 text-neutral-600 cursor-not-allowed'

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={`${base} ${disabled ? disabledStyle : enabled}`}
    >
      {children}
    </button>
  )
}
