import { LEADERBOARD_PAGE_SIZE } from '../../shared/slides'
import type { Quiz, Round } from '../../shared/types'
import { teamsWithLiveScores } from './hostScores'
import { useHostStore } from '../store/hostStore'
import type { LiveScores } from '../../shared/types'

/**
 * Send the current leaderboard page to the projector and advance to the next
 * page (wrapping at the end). Successive presses of L cycle through every
 * team page so the audience can read the whole list at the host's pace.
 *
 * If the team count fits within a single page (≤ LEADERBOARD_PAGE_SIZE) the
 * page index is always reset to 0 — the page indicator disappears in that
 * case and there's nothing to cycle through.
 */
export function pushLeaderboardCycling(quiz: Quiz, scores: LiveScores): void {
  const teamCount = quiz.teams.length
  const totalPages = Math.max(1, Math.ceil(teamCount / LEADERBOARD_PAGE_SIZE))
  const currentPage = useHostStore.getState().leaderboardPage
  // Clamp in case team count shrank since the last cycle.
  const page = Math.min(currentPage, totalPages - 1)

  void window.api.projector.send({
    slide: {
      kind: 'leaderboard',
      teams: teamsWithLiveScores(quiz.teams, scores),
      page
    },
    theme: quiz.theme,
    quizId: quiz.id
  })

  const nextPage = totalPages > 1 ? (page + 1) % totalPages : 0
  useHostStore.getState().setLeaderboardPage(nextPage)
}

/** Push the final / winners slide. No paging — only #1 teams are shown. */
export function pushFinal(quiz: Quiz, scores: LiveScores): void {
  void window.api.projector.send({
    slide: { kind: 'final', teams: teamsWithLiveScores(quiz.teams, scores) },
    theme: quiz.theme,
    quizId: quiz.id
  })
}

/** Push the round-end mini-leaderboard for a specific round. */
export function pushRoundResults(quiz: Quiz, round: Round, scores: LiveScores): void {
  void window.api.projector.send({
    slide: {
      kind: 'round-end',
      round,
      teams: teamsWithLiveScores(quiz.teams, scores)
    },
    theme: quiz.theme,
    quizId: quiz.id
  })
}
