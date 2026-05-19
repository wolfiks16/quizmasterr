import type { MediaQuestion, Round } from '../../../shared/types'
import { useEditorStore } from '../../store/editorStore'
import Field from './Field'
import MediaPicker from './MediaPicker'

interface MediaQuestionEditorProps {
  round: Round
  question: MediaQuestion
  quizId: string
}

export default function MediaQuestionEditor({
  round,
  question,
  quizId
}: MediaQuestionEditorProps): JSX.Element {
  const { updateQuestion } = useEditorStore()

  return (
    <div className="flex flex-col gap-4">
      <Field
        label="Медиа для вопроса"
        hint="Покажется на проекторе вместе с текстом вопроса (картинка, видео или аудио)"
      >
        <MediaPicker
          quizId={quizId}
          filename={question.questionMediaPath}
          kinds={['image', 'video', 'audio']}
          onChange={(filename) =>
            updateQuestion(round.id, question.id, { questionMediaPath: filename })
          }
        />
      </Field>

      <Field
        label="Медиа для ответа (необязательно)"
        hint="Воспроизведётся на слайде ответа: полный трек, кадр-разоблачение, видеофрагмент"
      >
        <MediaPicker
          quizId={quizId}
          filename={question.answerMediaPath}
          kinds={['image', 'video', 'audio']}
          onChange={(filename) =>
            updateQuestion(round.id, question.id, { answerMediaPath: filename })
          }
        />
      </Field>

      <Field label="Правильный ответ (текстом)">
        <input
          value={question.correctAnswer}
          onChange={(e) =>
            updateQuestion(round.id, question.id, { correctAnswer: e.target.value })
          }
          placeholder="Например, «Pulp Fiction»"
          className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-base outline-none transition focus:border-sand-400"
        />
      </Field>
    </div>
  )
}
