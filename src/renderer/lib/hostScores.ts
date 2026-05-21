import type { Team } from '../../shared/types'

/**
 * The host stores live scores in a Zustand map (teamId → questionId → points)
 * while `Quiz.teams[*].scores` itself is never mutated during a game session.
 * Slides that show team scores read `team.scores` directly, so every payload
 * pushed to the projector must first carry teams whose `scores` field has
 * been re-hydrated from the host store — otherwise the projector renders
 * stale zeros.
 */
export function teamsWithLiveScores(
  teams: Team[],
  hostScores: Record<string, Record<string, number>>
): Team[] {
  return teams.map((team) => ({
    ...team,
    scores: { ...(hostScores[team.id] ?? {}) }
  }))
}
