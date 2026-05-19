import { BrowserWindow, dialog, protocol, net } from 'electron'
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { copyFile, mkdir, stat } from 'node:fs/promises'
import { basename, extname, join, normalize, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import type { MediaKind, MediaPickResult } from '../shared/types'
import { quizMediaDir } from './paths'

const FILTER_EXTENSIONS: Record<MediaKind, string[]> = {
  image: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'],
  audio: ['mp3', 'm4a', 'wav', 'ogg', 'flac', 'aac'],
  video: ['mp4', 'webm', 'mov', 'mkv']
}

const KIND_LABELS: Record<MediaKind, string> = {
  image: 'Изображения',
  audio: 'Аудио',
  video: 'Видео'
}

export function registerMediaProtocol(): void {
  protocol.handle('media', async (request) => {
    try {
      // URL is media://<quizId>/<filename>; node's URL parses host=quizId
      const url = new URL(request.url)
      const quizId = decodeURIComponent(url.hostname)
      const relativeName = decodeURIComponent(url.pathname.replace(/^\//, ''))

      if (!quizId || !relativeName) {
        return new Response('Bad request', { status: 400 })
      }

      const root = quizMediaDir(quizId)
      const resolved = normalize(join(root, relativeName))
      // Guard against path traversal — must stay inside the quiz's media dir.
      if (!resolved.startsWith(root + sep) && resolved !== root) {
        return new Response('Forbidden', { status: 403 })
      }

      const fileUrl = pathToFileURL(resolved).toString()
      return net.fetch(fileUrl)
    } catch (err) {
      console.error('[media protocol] error', err)
      return new Response('Internal error', { status: 500 })
    }
  })
}

export async function pickMedia(kinds: MediaKind[]): Promise<MediaPickResult | null> {
  const win = BrowserWindow.getFocusedWindow() ?? BrowserWindow.getAllWindows()[0]
  const allExtensions = kinds.flatMap((k) => FILTER_EXTENSIONS[k])
  const filters = [
    { name: kinds.length === 1 ? KIND_LABELS[kinds[0]!] : 'Медиа', extensions: allExtensions },
    ...kinds.map((k) => ({ name: KIND_LABELS[k], extensions: FILTER_EXTENSIONS[k] })),
    { name: 'Все файлы', extensions: ['*'] }
  ]

  const result = await dialog.showOpenDialog(win!, {
    title: 'Выберите медиафайл',
    properties: ['openFile'],
    filters
  })

  if (result.canceled || result.filePaths.length === 0) return null
  const filePath = result.filePaths[0]!
  return { path: filePath, name: basename(filePath) }
}

/**
 * Copy the source file into <quizDir>/media/ with a content-hash-prefixed name.
 * Returns the relative filename only (e.g. "abcd1234ef567890.mp3"), which is
 * what gets stored in MediaQuestion.{questionMediaPath, answerMediaPath}.
 */
export async function saveMedia(quizId: string, sourcePath: string): Promise<string> {
  await stat(sourcePath) // throws if the file is gone
  const mediaDir = quizMediaDir(quizId)
  await mkdir(mediaDir, { recursive: true })

  const hash = await hashFile(sourcePath)
  const ext = extname(sourcePath).toLowerCase()
  const filename = `${hash.slice(0, 16)}${ext}`
  const target = join(mediaDir, filename)

  // If a file with this hash+ext already exists, skip the copy — content matches.
  const exists = await stat(target).then(
    () => true,
    () => false
  )
  if (!exists) {
    await copyFile(sourcePath, target)
  }
  return filename
}

async function hashFile(path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = createHash('sha256')
    const stream = createReadStream(path)
    stream.on('error', reject)
    stream.on('data', (chunk) => hash.update(chunk))
    stream.on('end', () => resolve(hash.digest('hex')))
  })
}
