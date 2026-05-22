import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react'
import {
  validateQuiz,
  type IssueLocation,
  type ValidationIssue
} from '../../../shared/validation'
import type { Quiz } from '../../../shared/types'
import { useEditorStore } from '../../store/editorStore'
import Modal from '../Modal'

interface ValidationPanelProps {
  open: boolean
  onClose: () => void
  quiz: Quiz
  /** Called when the user clicks an issue that points at a Team. */
  onJumpToTeams?: () => void
}

export default function ValidationPanel({
  open,
  onClose,
  quiz,
  onJumpToTeams
}: ValidationPanelProps): JSX.Element {
  const { selectRound, selectQuestion } = useEditorStore()
  const report = validateQuiz(quiz)
  const total = report.errors.length + report.warnings.length

  const jump = (location: IssueLocation): void => {
    switch (location.kind) {
      case 'quiz':
        // Nothing focusable — just close and let the user see the title input.
        break
      case 'round':
        selectRound(location.roundId)
        break
      case 'question':
        selectQuestion(location.roundId, location.questionId)
        break
      case 'team':
        onJumpToTeams?.()
        break
    }
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Проверка квиза" widthClass="max-w-2xl">
      {total === 0 ? (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <CheckCircle2 size={36} className="text-emerald-400" />
          <div className="text-lg text-neutral-200">Всё в порядке</div>
          <div className="text-sm text-neutral-500">
            Ни ошибок, ни предупреждений — можно запускать.
          </div>
        </div>
      ) : (
        <div className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto">
          {report.errors.length > 0 && (
            <IssueGroup
              title="Ошибки"
              accent="red"
              icon={<AlertCircle size={14} />}
              issues={report.errors}
              onPick={jump}
            />
          )}
          {report.warnings.length > 0 && (
            <IssueGroup
              title="Предупреждения"
              accent="yellow"
              icon={<AlertTriangle size={14} />}
              issues={report.warnings}
              onPick={jump}
            />
          )}
          <p className="border-t border-neutral-800 pt-3 text-xs text-neutral-500">
            Ошибки скорее всего сломают режим ведения. Предупреждения — на всякий
            случай: квиз запустится, но что-то выглядит забытым.
          </p>
        </div>
      )}
    </Modal>
  )
}

function IssueGroup({
  title,
  accent,
  icon,
  issues,
  onPick
}: {
  title: string
  accent: 'red' | 'yellow'
  icon: JSX.Element
  issues: ValidationIssue[]
  onPick: (location: IssueLocation) => void
}): JSX.Element {
  const colors =
    accent === 'red'
      ? {
          chip: 'bg-red-900/30 text-red-200 border-red-700/40',
          dot: 'text-red-300'
        }
      : {
          chip: 'bg-amber-900/30 text-amber-200 border-amber-700/40',
          dot: 'text-amber-300'
        }
  return (
    <section>
      <div
        className={`mb-2 inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs uppercase tracking-wider ${colors.chip}`}
      >
        {icon} {title} · {issues.length}
      </div>
      <ul className="flex flex-col gap-1">
        {issues.map((issue, i) => (
          <li key={`${issue.code}-${i}`}>
            <button
              onClick={() => onPick(issue.location)}
              className="flex w-full items-start gap-2 rounded-lg border border-neutral-800 bg-neutral-900/40 px-3 py-2 text-left text-sm text-neutral-200 transition hover:border-neutral-700 hover:bg-neutral-900"
            >
              <span className={`mt-0.5 shrink-0 ${colors.dot}`}>•</span>
              <span className="flex-1">{issue.message}</span>
              {issue.location.kind !== 'quiz' && (
                <span className="shrink-0 self-center text-xs text-neutral-500">
                  Перейти →
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
