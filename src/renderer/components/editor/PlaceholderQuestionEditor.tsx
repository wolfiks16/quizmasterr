import type { PlaceholderQuestion, Round } from '../../../shared/types'
import { useEditorStore } from '../../store/editorStore'
import Field from './Field'

interface PlaceholderQuestionEditorProps {
  round: Round
  question: PlaceholderQuestion
}

export default function PlaceholderQuestionEditor({
  round,
  question
}: PlaceholderQuestionEditorProps): JSX.Element {
  const { updateQuestion } = useEditorStore()
  return (
    <Field
      label="Инструкция для ведущего"
      hint="Покажется только на экране ведущего — на проекторе зрители увидят только текст вопроса"
    >
      <textarea
        value={question.instruction}
        onChange={(e) =>
          updateQuestion(round.id, question.id, { instruction: e.target.value })
        }
        rows={4}
        placeholder="Например, «Попроси по одному представителю от каждой команды, дай им список из 5 треков»"
        className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none transition focus:border-sand-400"
      />
    </Field>
  )
}
