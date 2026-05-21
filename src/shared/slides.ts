import type { Question, Quiz, Round, Team, Theme } from './types'

export type Slide =
  | { kind: 'round-intro'; round: Round }
  | { kind: 'round-rules'; round: Round }
  | { kind: 'question'; round: Round; question: Question; questionIndex: number }
  | { kind: 'round-repeat'; round: Round }
  | { kind: 'round-collect'; round: Round }
  | { kind: 'answer'; round: Round; question: Question; questionIndex: number }
  | { kind: 'round-end'; round: Round; teams: Team[] }
  /**
   * The full team list is always carried so the slide can rank correctly,
   * regardless of which page is being shown. The slide slices internally.
   */
  | { kind: 'leaderboard'; teams: Team[]; page?: number }
  | { kind: 'final'; teams: Team[] }

/** Max teams shown on a single leaderboard slide before paging kicks in. */
export const LEADERBOARD_PAGE_SIZE = 8

/**
 * Round-end / leaderboard / final slides are pushed manually by the host
 * from the score sheet, so they don't appear in the auto-generated slide
 * plan. The plan covers what the audience needs to see in fixed order:
 * intro → rules → questions → (repeat) → collect → answers. The final
 * "winner" slide stays at the end of the plan as a placeholder cue but
 * the actual scoring slides are pushed on-demand.
 */
export function expandQuizToSlides(quiz: Quiz): Slide[] {
  const slides: Slide[] = []
  for (const round of quiz.rounds) {
    slides.push({ kind: 'round-intro', round })
    if (round.rules.length > 0) slides.push({ kind: 'round-rules', round })
    round.questions.forEach((q, i) =>
      slides.push({ kind: 'question', round, question: q, questionIndex: i })
    )
    if (round.showRepeatBlock) slides.push({ kind: 'round-repeat', round })
    slides.push({ kind: 'round-collect', round })
    round.questions.forEach((q, i) =>
      slides.push({ kind: 'answer', round, question: q, questionIndex: i })
    )
  }
  slides.push({ kind: 'final', teams: quiz.teams })
  return slides
}

/** Stable identifier so navigation can persist across re-renders. */
export function slideId(slide: Slide): string {
  switch (slide.kind) {
    case 'round-intro':
    case 'round-rules':
    case 'round-repeat':
    case 'round-collect':
    case 'round-end':
      return `${slide.kind}:${slide.round.id}`
    case 'question':
    case 'answer':
      return `${slide.kind}:${slide.round.id}:${slide.question.id}`
    case 'leaderboard':
      return 'leaderboard'
    case 'final':
      return 'final'
  }
}

/** Sum a team's points awarded to all questions inside a single round. */
export function roundScore(team: Team, round: Round): number {
  return round.questions.reduce((sum, q) => sum + (team.scores[q.id] ?? 0), 0)
}

/** Sum a team's points across the entire quiz. */
export function totalScore(team: Team): number {
  return Object.values(team.scores).reduce((sum, v) => sum + v, 0)
}

export interface RankedTeam {
  team: Team
  score: number
  /**
   * 1-based dense ranking ("1223"): tied teams share the same rank and the
   * next distinct score gets rank + 1 — no gaps in the sequence.
   * Example: scores [10, 10, 10, 8, 8, 5] → ranks [1, 1, 1, 2, 2, 3].
   */
  rank: number
}

/** Rank teams by total score with ties at the same rank. */
export function rankTeams(teams: Team[]): RankedTeam[] {
  return rankByScore(teams, (t) => totalScore(t))
}

/** Rank teams by their score within a single round, with ties. */
export function rankTeamsByRound(teams: Team[], round: Round): RankedTeam[] {
  return rankByScore(teams, (t) => roundScore(t, round))
}

function rankByScore(teams: Team[], scoreFn: (t: Team) => number): RankedTeam[] {
  const withScores = teams.map((t) => ({ team: t, score: scoreFn(t) }))
  withScores.sort((a, b) => b.score - a.score)
  const out: RankedTeam[] = []
  let prevScore = Number.POSITIVE_INFINITY
  let rank = 0
  for (const row of withScores) {
    if (row.score !== prevScore) rank += 1
    out.push({ team: row.team, score: row.score, rank })
    prevScore = row.score
  }
  return out
}

/** Payload sent from the host renderer to the projector window. */
export interface ProjectorPayload {
  slide: Slide
  theme: Theme
  quizId: string
}
