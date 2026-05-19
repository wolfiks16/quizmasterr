/**
 * One active session per quiz. Stored as sessions/<quizId>.json so a crash
 * mid-game can be picked up next launch.
 */
export interface Session {
  quizId: string
  /** ISO timestamp when the host first opened this session. */
  startedAt: string
  /** ISO timestamp of the last autosave. */
  updatedAt: string
  /** Index into expandQuizToSlides(quiz). */
  currentSlideIndex: number
  /** teamId → questionId → points awarded. Mirrors Team.scores in the quiz. */
  scores: Record<string, Record<string, number>>
  timer: SessionTimer
}

export interface SessionTimer {
  /** User-selected duration (s). 0 if no timer is set. */
  total: number
  /** Remaining seconds at the moment of the last autosave. */
  remaining: number
  /** True if the timer was counting down at the last autosave. */
  running: boolean
}

export function emptyTimer(): SessionTimer {
  return { total: 0, remaining: 0, running: false }
}
