/**
 * Build a renderer-safe URL for a quiz media file.
 * The main process registers a custom "media://" protocol that serves files
 * from <Documents>/QuizMaster/quizzes/<quizId>/media/<filename> with path
 * traversal protection.
 */
export function mediaUrl(quizId: string, filename: string | undefined): string | null {
  if (!filename) return null
  return `media://${encodeURIComponent(quizId)}/${encodeURIComponent(filename)}`
}
