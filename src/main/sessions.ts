import { existsSync } from 'node:fs'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Session } from '../shared/session'
import { sessionsDir } from './paths'

function sessionFile(quizId: string): string {
  return join(sessionsDir(), `${quizId}.json`)
}

export async function saveSession(session: Session): Promise<void> {
  await mkdir(sessionsDir(), { recursive: true })
  const target = sessionFile(session.quizId)
  const tmp = `${target}.tmp`
  const payload: Session = { ...session, updatedAt: new Date().toISOString() }
  await writeFile(tmp, JSON.stringify(payload, null, 2), 'utf-8')
  await rename(tmp, target)
}

export async function loadSession(quizId: string): Promise<Session | null> {
  const file = sessionFile(quizId)
  if (!existsSync(file)) return null
  try {
    const raw = await readFile(file, 'utf-8')
    const parsed: unknown = JSON.parse(raw)
    if (!isSession(parsed) || parsed.quizId !== quizId) {
      console.warn(`[sessions] ${quizId}.json failed shape check`)
      return null
    }
    return parsed
  } catch (err) {
    console.warn('[sessions] failed to read', err)
    return null
  }
}

export async function deleteSession(quizId: string): Promise<void> {
  const file = sessionFile(quizId)
  if (!existsSync(file)) return
  await rm(file, { force: true })
}

function isSession(value: unknown): value is Session {
  if (typeof value !== 'object' || value === null) return false
  const s = value as Partial<Session>
  return (
    typeof s.quizId === 'string' &&
    typeof s.startedAt === 'string' &&
    typeof s.updatedAt === 'string' &&
    typeof s.currentSlideIndex === 'number' &&
    typeof s.scores === 'object' &&
    s.scores !== null &&
    typeof s.timer === 'object' &&
    s.timer !== null
  )
}
