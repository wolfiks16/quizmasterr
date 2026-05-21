import { BrowserWindow, dialog } from 'electron'
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import {
  PACK_FORMAT,
  PACK_VERSION,
  isQuizPack,
  mimeFromExtension,
  type QuizPack
} from '../shared/pack'
import { isQuiz, newId, summarize } from '../shared/quiz'
import type {
  MediaQuestion,
  Question,
  Quiz,
  QuizExportResult,
  QuizImportResult
} from '../shared/types'
import { quizDir, quizFile, quizMediaDir } from './paths'
import { ensureDataDirs, loadQuiz } from './storage'

/**
 * Read a quiz from disk, bundle every referenced media file as base64, and
 * write the result as a single .qmpack JSON file. Returns null if the user
 * cancelled the Save dialog.
 */
export async function exportQuiz(quizId: string): Promise<QuizExportResult | null> {
  const quiz = await loadQuiz(quizId)
  if (!quiz) throw new Error(`Quiz ${quizId} not found`)

  const filenames = collectMediaFilenames(quiz)
  const media: QuizPack['media'] = {}
  const mediaRoot = quizMediaDir(quizId)
  for (const filename of filenames) {
    const filePath = join(mediaRoot, filename)
    try {
      const bytes = await readFile(filePath)
      media[filename] = {
        mime: mimeFromExtension(filename),
        data: bytes.toString('base64')
      }
    } catch (err) {
      // Missing or unreadable file — skip it rather than abort the whole export,
      // and warn so the host knows the recipient will see a placeholder.
      console.warn(`[pack] skipping missing media ${filename}:`, err)
    }
  }

  const pack: QuizPack = {
    format: PACK_FORMAT,
    version: PACK_VERSION,
    exportedAt: new Date().toISOString(),
    quiz,
    media
  }

  const win = BrowserWindow.getFocusedWindow() ?? BrowserWindow.getAllWindows()[0]
  const defaultName = `${slugifyForFilename(quiz.title) || 'quiz'}.qmpack`
  const result = await dialog.showSaveDialog(win!, {
    title: 'Экспортировать квиз',
    defaultPath: defaultName,
    filters: [
      { name: 'QuizMaster pack', extensions: ['qmpack'] },
      { name: 'JSON', extensions: ['json'] }
    ]
  })

  if (result.canceled || !result.filePath) return null

  // Write atomically — full pack to .tmp, then rename.
  const target = result.filePath
  const tmp = `${target}.tmp`
  await writeFile(tmp, JSON.stringify(pack), 'utf-8')
  await rename(tmp, target)

  const written = await stat(target)
  return {
    path: target,
    bytes: written.size,
    mediaCount: Object.keys(media).length
  }
}

/**
 * Show an Open dialog, parse a .qmpack file, and import it as a fresh quiz
 * with a brand-new id. Returns null if the user cancelled.
 */
export async function importQuiz(): Promise<QuizImportResult | null> {
  const win = BrowserWindow.getFocusedWindow() ?? BrowserWindow.getAllWindows()[0]
  const pickResult = await dialog.showOpenDialog(win!, {
    title: 'Импортировать квиз',
    properties: ['openFile'],
    filters: [
      { name: 'QuizMaster pack', extensions: ['qmpack', 'json'] },
      { name: 'Все файлы', extensions: ['*'] }
    ]
  })

  if (pickResult.canceled || pickResult.filePaths.length === 0) return null

  const filePath = pickResult.filePaths[0]!
  const raw = await readFile(filePath, 'utf-8')

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch (err) {
    throw new Error('Файл не является корректным JSON')
  }

  if (!isQuizPack(parsed)) {
    throw new Error('Файл не похож на пакет QuizMaster (.qmpack)')
  }
  if (parsed.version > PACK_VERSION) {
    throw new Error(
      `Пакет создан в более новой версии (v${parsed.version}). Обновите QuizMaster.`
    )
  }
  if (!isQuiz(parsed.quiz)) {
    throw new Error('Структура квиза внутри пакета повреждена')
  }

  await ensureDataDirs()

  // Assign a fresh id so re-importing the same pack creates a new quiz
  // rather than overwriting an existing one. Title gets a hint suffix only
  // when an obvious collision with the library is likely — but skipping that
  // check keeps imports cheap; the user can rename in the editor.
  const now = new Date().toISOString()
  const fresh: Quiz = {
    ...parsed.quiz,
    id: newId(),
    createdAt: now,
    updatedAt: now
  }

  const targetDir = quizDir(fresh.id)
  const mediaDir = quizMediaDir(fresh.id)
  await mkdir(targetDir, { recursive: true })
  await mkdir(mediaDir, { recursive: true })

  // Write media files first — that way if quiz.json gets written but
  // we crash before media, the quiz is at least visible (with broken refs).
  // The opposite order would leave orphan media if quiz.json fails.
  let mediaCount = 0
  for (const [rawName, entry] of Object.entries(parsed.media)) {
    const safeName = basename(rawName) // strip any path segments
    if (!safeName || safeName === '.' || safeName === '..') continue
    try {
      const buf = Buffer.from(entry.data, 'base64')
      await writeFile(join(mediaDir, safeName), buf)
      mediaCount++
    } catch (err) {
      console.warn(`[pack] failed to write media ${safeName}:`, err)
    }
  }

  // Write quiz.json atomically.
  const quizPath = quizFile(fresh.id)
  const tmp = `${quizPath}.tmp`
  await mkdir(dirname(quizPath), { recursive: true })
  await writeFile(tmp, JSON.stringify(fresh, null, 2), 'utf-8')
  await rename(tmp, quizPath)

  return {
    summary: summarize(fresh),
    mediaCount
  }
}

// --- internals ---

function collectMediaFilenames(quiz: Quiz): Set<string> {
  const out = new Set<string>()
  for (const round of quiz.rounds) {
    for (const q of round.questions) {
      if (!isMediaQuestion(q)) continue
      if (q.questionMediaPath) out.add(q.questionMediaPath)
      if (q.answerMediaPath) out.add(q.answerMediaPath)
    }
  }
  return out
}

function isMediaQuestion(q: Question): q is MediaQuestion {
  return q.type === 'media'
}

/**
 * Make a quiz title safe for the cross-platform file system. Keeps Cyrillic
 * (modern Windows / macOS / Linux all handle it fine), strips illegal chars,
 * and collapses whitespace.
 */
function slugifyForFilename(title: string): string {
  const cleaned = title
    .replace(/[\\/:*?"<>|]/g, '') // illegal on Windows
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x1f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
  return cleaned.slice(0, 80)
}
