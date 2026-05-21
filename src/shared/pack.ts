/**
 * Single-file quiz package format.
 *
 * A QuizPack is a self-contained JSON document that bundles a Quiz together
 * with every media file it references, so quizzes can be shared between PCs
 * over email / messengers / USB sticks. Media payloads are inlined as base64
 * which inflates size by ~33% — acceptable for the typical image/audio mix,
 * and avoids depending on a zip library.
 *
 * `format` + `version` let importers reject foreign files cleanly and let
 * future versions add fields without breaking old packs.
 */

import type { Quiz } from './types'

export const PACK_FORMAT = 'quizmaster-pack' as const
export const PACK_VERSION = 1 as const

export interface QuizPackMedia {
  /** MIME type, best-effort from the file extension. Optional — used as a hint. */
  mime?: string
  /** base64-encoded file contents. */
  data: string
}

export interface QuizPack {
  format: typeof PACK_FORMAT
  version: number
  exportedAt: string
  /**
   * The Quiz object exactly as stored on disk. Media references inside
   * (questionMediaPath / answerMediaPath) point at keys in the `media` map.
   */
  quiz: Quiz
  /** Map from relative filename (as stored in MediaQuestion paths) to file data. */
  media: Record<string, QuizPackMedia>
}

/** Lightweight shape check used by the importer to reject foreign files. */
export function isQuizPack(value: unknown): value is QuizPack {
  if (typeof value !== 'object' || value === null) return false
  const p = value as Partial<QuizPack>
  if (p.format !== PACK_FORMAT) return false
  if (typeof p.version !== 'number') return false
  if (typeof p.exportedAt !== 'string') return false
  if (typeof p.quiz !== 'object' || p.quiz === null) return false
  if (typeof p.media !== 'object' || p.media === null) return false
  return true
}

const MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.flac': 'audio/flac',
  '.aac': 'audio/aac',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.mkv': 'video/x-matroska'
}

export function mimeFromExtension(filename: string): string | undefined {
  const dot = filename.lastIndexOf('.')
  if (dot === -1) return undefined
  return MIME_BY_EXT[filename.slice(dot).toLowerCase()]
}
