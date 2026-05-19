import { copyFile, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Quiz, QuizSummary } from '../shared/types'
import { isQuiz, newId, summarize } from '../shared/quiz'
import { quizDir, quizFile, quizMediaDir, quizzesDir, sessionsDir } from './paths'

/** Ensure base directories exist. Idempotent. */
export async function ensureDataDirs(): Promise<void> {
  await mkdir(quizzesDir(), { recursive: true })
  await mkdir(sessionsDir(), { recursive: true })
}

/** List all quizzes as summaries. Skips corrupt entries with a warning. */
export async function listQuizzes(): Promise<QuizSummary[]> {
  await ensureDataDirs()
  const entries = await readdir(quizzesDir(), { withFileTypes: true })
  const summaries: QuizSummary[] = []
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    try {
      const quiz = await readQuizJson(entry.name)
      if (quiz) summaries.push(summarize(quiz))
    } catch (err) {
      console.warn(`[storage] skipping ${entry.name}:`, err)
    }
  }
  summaries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  return summaries
}

export async function loadQuiz(id: string): Promise<Quiz | null> {
  return readQuizJson(id)
}

/**
 * Atomically write quiz.json — first to a temp file, then rename.
 * Prevents leaving a half-written file if the app crashes mid-write.
 */
export async function saveQuiz(quiz: Quiz): Promise<void> {
  await ensureDataDirs()
  await mkdir(quizDir(quiz.id), { recursive: true })
  await mkdir(quizMediaDir(quiz.id), { recursive: true })

  const updated: Quiz = { ...quiz, updatedAt: new Date().toISOString() }
  const target = quizFile(quiz.id)
  const tmp = `${target}.tmp`
  await writeFile(tmp, JSON.stringify(updated, null, 2), 'utf-8')
  await rename(tmp, target)
}

export async function deleteQuiz(id: string): Promise<void> {
  const dir = quizDir(id)
  if (!existsSync(dir)) return
  await rm(dir, { recursive: true, force: true })
}

/** Copy a quiz directory (including media) under a fresh id. */
export async function duplicateQuiz(id: string): Promise<QuizSummary> {
  const source = await readQuizJson(id)
  if (!source) throw new Error(`Quiz ${id} not found`)

  const newQuizId = newId()
  const sourceDir = quizDir(id)
  const targetDir = quizDir(newQuizId)
  await mkdir(targetDir, { recursive: true })
  await mkdir(join(targetDir, 'media'), { recursive: true })

  // Copy media files (best-effort — non-existent dir is fine)
  await copyDirContents(join(sourceDir, 'media'), join(targetDir, 'media'))

  const now = new Date().toISOString()
  const duplicate: Quiz = {
    ...source,
    id: newQuizId,
    title: `${source.title} (копия)`,
    createdAt: now,
    updatedAt: now
  }
  await writeFile(quizFile(newQuizId), JSON.stringify(duplicate, null, 2), 'utf-8')
  return summarize(duplicate)
}

// --- internals ---

async function readQuizJson(id: string): Promise<Quiz | null> {
  const file = quizFile(id)
  if (!existsSync(file)) return null
  const raw = await readFile(file, 'utf-8')
  const parsed: unknown = JSON.parse(raw)
  if (!isQuiz(parsed)) {
    console.warn(`[storage] quiz.json for ${id} failed schema check`)
    return null
  }
  return parsed
}

async function copyDirContents(src: string, dest: string): Promise<void> {
  if (!existsSync(src)) return
  const entries = await readdir(src, { withFileTypes: true })
  for (const entry of entries) {
    if (entry.isFile()) {
      await copyFile(join(src, entry.name), join(dest, entry.name))
    }
  }
}
