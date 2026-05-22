import type { Question, Quiz, QuizSummary, Round, Theme } from './types'

export function newId(): string {
  return globalThis.crypto.randomUUID()
}

export function defaultTheme(): Theme {
  return {
    bgColor: '#f8edd0',
    accentColor: '#dca73c',
    textColor: '#3b2a16',
    fontFamily: 'Inter',
    decorations: 'circles'
  }
}

export function createEmptyQuiz(title = 'Новый квиз'): Quiz {
  const now = new Date().toISOString()
  return {
    id: newId(),
    title,
    theme: defaultTheme(),
    rounds: [],
    teams: [],
    createdAt: now,
    updatedAt: now
  }
}

export function createEmptyRound(num: number): Round {
  return {
    id: newId(),
    num,
    title: `Раунд ${num}`,
    color: '#dca73c',
    pointsPerQuestion: 1,
    rules: [],
    questions: [],
    showRepeatBlock: false,
    secondsPerQuestion: 0,
    autoStartDelay: 0
  }
}

export function summarize(quiz: Quiz): QuizSummary {
  const questionCount = quiz.rounds.reduce((sum, r) => sum + r.questions.length, 0)
  return {
    id: quiz.id,
    title: quiz.title,
    description: quiz.description,
    roundCount: quiz.rounds.length,
    questionCount,
    updatedAt: quiz.updatedAt,
    createdAt: quiz.createdAt,
    themeAccent: quiz.theme.accentColor
  }
}

/** Best-effort validator — returns null if the JSON is missing required fields. */
export function isQuiz(value: unknown): value is Quiz {
  if (typeof value !== 'object' || value === null) return false
  const q = value as Partial<Quiz>
  if (typeof q.id !== 'string' || typeof q.title !== 'string') return false
  if (typeof q.createdAt !== 'string' || typeof q.updatedAt !== 'string') return false
  if (typeof q.theme !== 'object' || q.theme === null) return false
  if (!Array.isArray(q.rounds)) return false
  if (!Array.isArray(q.teams)) return false
  return true
}

const questionTypes: ReadonlySet<Question['type']> = new Set([
  'abcd',
  'open',
  'media',
  'placeholder'
])

/** Discriminator helper — useful when iterating typed questions. */
export function isQuestionType(value: string): value is Question['type'] {
  return questionTypes.has(value as Question['type'])
}
