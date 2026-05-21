import type { Question, Quiz, Round, Team, Theme } from './types'

export type Slide =
  | { kind: 'round-intro'; round: Round }
  | { kind: 'round-rules'; round: Round }
  | { kind: 'question'; round: Round; question: Question; questionIndex: number }
  | { kind: 'round-repeat'; round: Round }
  | { kind: 'round-collect'; round: Round }
  | { kind: 'answer'; round: Round; question: Question; questionIndex: number }
  | { kind: 'round-end'; round: Round; teams: Team[] }
  | { kind: 'leaderboard'; teams: Team[] }
  | { kind: 'final'; teams: Team[] }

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
    slides.push({ kind: 'round-end', round, teams: quiz.teams })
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
   * 1-based standard competition ranking ("1224"): tied teams share the same
   * rank and the next rank is offset by the size of the tie group.
   * Example: scores [10, 10, 10, 8, 8, 5] → ranks [1, 1, 1, 4, 4, 6].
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
  let prevRank = 0
  withScores.forEach((row, idx) => {
    const rank = row.score === prevScore ? prevRank : idx + 1
    out.push({ team: row.team, score: row.score, rank })
    prevScore = row.score
    prevRank = rank
  })
  return out
}

/** Payload sent from the host renderer to the projector window. */
export interface ProjectorPayload {
  slide: Slide
  theme: Theme
  quizId: string
}
