import { app } from 'electron'
import { join } from 'node:path'

/** Root directory for all QuizMaster data, inside the user's Documents folder. */
export function dataRoot(): string {
  return join(app.getPath('documents'), 'QuizMaster')
}

export function quizzesDir(): string {
  return join(dataRoot(), 'quizzes')
}

export function sessionsDir(): string {
  return join(dataRoot(), 'sessions')
}

export function quizDir(quizId: string): string {
  return join(quizzesDir(), quizId)
}

export function quizFile(quizId: string): string {
  return join(quizDir(quizId), 'quiz.json')
}

export function quizMediaDir(quizId: string): string {
  return join(quizDir(quizId), 'media')
}
