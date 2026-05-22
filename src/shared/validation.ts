import type { Question, Quiz, Round } from './types'

export type IssueSeverity = 'error' | 'warning'

/**
 * Location anchor — used by the editor UI to focus the offending entity
 * when the user clicks an issue. `kind: 'quiz'` means top-level (title /
 * teams / theme); the others point at a specific round / question.
 */
export type IssueLocation =
  | { kind: 'quiz' }
  | { kind: 'round'; roundId: string }
  | { kind: 'question'; roundId: string; questionId: string }
  | { kind: 'team'; teamId: string }

export interface ValidationIssue {
  severity: IssueSeverity
  code: string
  message: string
  location: IssueLocation
}

export interface ValidationReport {
  errors: ValidationIssue[]
  warnings: ValidationIssue[]
}

/**
 * Walk the quiz and surface any problems that would either break the
 * Host experience (errors) or look like a forgotten step (warnings).
 *
 * Validation is non-blocking — the host can still save and run a quiz
 * with issues; the editor just shows what's wrong so it's easy to fix.
 */
export function validateQuiz(quiz: Quiz): ValidationReport {
  const errors: ValidationIssue[] = []
  const warnings: ValidationIssue[] = []

  if (!quiz.title.trim()) {
    errors.push({
      severity: 'error',
      code: 'quiz.empty-title',
      message: 'У квиза не указано название',
      location: { kind: 'quiz' }
    })
  }

  if (quiz.rounds.length === 0) {
    errors.push({
      severity: 'error',
      code: 'quiz.no-rounds',
      message: 'В квизе нет ни одного раунда',
      location: { kind: 'quiz' }
    })
  }

  if (quiz.teams.length === 0) {
    warnings.push({
      severity: 'warning',
      code: 'quiz.no-teams',
      message: 'В квизе не добавлены команды — без них Host не сможет вести счёт',
      location: { kind: 'quiz' }
    })
  } else {
    const seenNames = new Map<string, string>()
    for (const team of quiz.teams) {
      const norm = team.name.trim().toLowerCase()
      if (!norm) {
        warnings.push({
          severity: 'warning',
          code: 'team.empty-name',
          message: 'Команда без названия',
          location: { kind: 'team', teamId: team.id }
        })
        continue
      }
      const prevId = seenNames.get(norm)
      if (prevId) {
        warnings.push({
          severity: 'warning',
          code: 'team.duplicate-name',
          message: `Две команды называются «${team.name}»`,
          location: { kind: 'team', teamId: team.id }
        })
      } else {
        seenNames.set(norm, team.id)
      }
    }
  }

  for (const round of quiz.rounds) {
    validateRound(round, errors, warnings)
  }

  return { errors, warnings }
}

function validateRound(
  round: Round,
  errors: ValidationIssue[],
  warnings: ValidationIssue[]
): void {
  if (!round.title.trim()) {
    warnings.push({
      severity: 'warning',
      code: 'round.empty-title',
      message: `Раунд ${round.num} без названия`,
      location: { kind: 'round', roundId: round.id }
    })
  }

  if (round.questions.length === 0) {
    errors.push({
      severity: 'error',
      code: 'round.no-questions',
      message: `В раунде «${round.title || `Раунд ${round.num}`}» нет вопросов`,
      location: { kind: 'round', roundId: round.id }
    })
    return
  }

  for (const question of round.questions) {
    validateQuestion(question, round, errors, warnings)
  }
}

function validateQuestion(
  q: Question,
  round: Round,
  errors: ValidationIssue[],
  warnings: ValidationIssue[]
): void {
  const where = { kind: 'question' as const, roundId: round.id, questionId: q.id }
  const label = `«${round.title || `Раунд ${round.num}`}»`

  if (!q.text.trim() && q.type !== 'placeholder') {
    errors.push({
      severity: 'error',
      code: 'question.empty-text',
      message: `Вопрос без текста в ${label}`,
      location: where
    })
  }

  switch (q.type) {
    case 'abcd': {
      if (q.options.length < 2) {
        errors.push({
          severity: 'error',
          code: 'abcd.too-few-options',
          message: `ABCD-вопрос в ${label}: меньше 2 вариантов`,
          location: where
        })
      }
      const nonEmpty = q.options.filter((o) => o.trim().length > 0).length
      if (nonEmpty < q.options.length) {
        warnings.push({
          severity: 'warning',
          code: 'abcd.empty-option',
          message: `ABCD-вопрос в ${label}: есть пустые варианты ответа`,
          location: where
        })
      }
      const correct = q.options[q.correctIndex]
      if (!correct || !correct.trim()) {
        errors.push({
          severity: 'error',
          code: 'abcd.no-correct',
          message: `ABCD-вопрос в ${label}: не отмечен правильный вариант`,
          location: where
        })
      }
      break
    }
    case 'open': {
      if (!q.correctAnswer.trim()) {
        errors.push({
          severity: 'error',
          code: 'open.no-answer',
          message: `Открытый вопрос в ${label}: не указан правильный ответ`,
          location: where
        })
      }
      break
    }
    case 'media': {
      if (!q.questionMediaPath) {
        errors.push({
          severity: 'error',
          code: 'media.no-question-media',
          message: `Медиа-вопрос в ${label}: не прикреплён файл вопроса`,
          location: where
        })
      }
      if (!q.correctAnswer.trim()) {
        warnings.push({
          severity: 'warning',
          code: 'media.no-answer',
          message: `Медиа-вопрос в ${label}: не указан правильный ответ`,
          location: where
        })
      }
      break
    }
    case 'placeholder': {
      if (!q.instruction.trim()) {
        warnings.push({
          severity: 'warning',
          code: 'placeholder.no-instruction',
          message: `Плейсхолдер в ${label}: инструкция для ведущего пуста`,
          location: where
        })
      }
      break
    }
  }
}

/** Convenience: total issue count across errors + warnings. */
export function totalIssueCount(report: ValidationReport): number {
  return report.errors.length + report.warnings.length
}
