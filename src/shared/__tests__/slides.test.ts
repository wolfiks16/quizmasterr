import { describe, expect, it } from 'vitest'
import {
  expandQuizToSlides,
  rankTeams,
  rankTeamsByRound,
  slideId,
  roundScore,
  totalScore,
  LEADERBOARD_PAGE_SIZE
} from '../slides'
import { createEmptyQuiz, createEmptyRound } from '../quiz'
import type { ABCDQuestion, Quiz, Round, Team } from '../types'

function makeABCD(idSuffix: string, points = 1): ABCDQuestion {
  return {
    id: `q-${idSuffix}`,
    type: 'abcd',
    text: `Question ${idSuffix}`,
    points,
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 0
  }
}

function makeTeam(name: string, scores: Record<string, number> = {}): Team {
  return { id: `t-${name}`, name, scores }
}

describe('rankTeams', () => {
  it('returns empty list when no teams', () => {
    expect(rankTeams([])).toEqual([])
  })

  it('assigns dense ranks (1,1,1,2) on ties', () => {
    const a = makeTeam('A', { q1: 5, q2: 5 }) // 10
    const b = makeTeam('B', { q1: 5, q2: 5 }) // 10
    const c = makeTeam('C', { q1: 5, q2: 5 }) // 10
    const d = makeTeam('D', { q1: 4 }) // 4
    const ranks = rankTeams([a, b, c, d])
    expect(ranks.map((r) => r.rank)).toEqual([1, 1, 1, 2])
    // Three teams share #1 and the next-lower score is rank 2, NOT 4.
    expect(ranks.map((r) => r.score)).toEqual([10, 10, 10, 4])
  })

  it('handles distinct scores cleanly', () => {
    const a = makeTeam('A', { q: 10 })
    const b = makeTeam('B', { q: 8 })
    const c = makeTeam('C', { q: 6 })
    expect(rankTeams([a, b, c]).map((r) => r.rank)).toEqual([1, 2, 3])
  })

  it('respects multiple tie groups (1,1,2,3,3)', () => {
    const teams = [
      makeTeam('A', { q: 10 }),
      makeTeam('B', { q: 10 }),
      makeTeam('C', { q: 7 }),
      makeTeam('D', { q: 4 }),
      makeTeam('E', { q: 4 })
    ]
    expect(rankTeams(teams).map((r) => r.rank)).toEqual([1, 1, 2, 3, 3])
  })

  it('sorts teams descending by score before ranking', () => {
    const teams = [
      makeTeam('Last', { q: 1 }),
      makeTeam('Top', { q: 10 }),
      makeTeam('Mid', { q: 5 })
    ]
    const ranked = rankTeams(teams)
    expect(ranked.map((r) => r.team.name)).toEqual(['Top', 'Mid', 'Last'])
    expect(ranked.map((r) => r.rank)).toEqual([1, 2, 3])
  })
})

describe('rankTeamsByRound', () => {
  it('only counts questions inside the given round', () => {
    const q1 = makeABCD('1')
    const q2 = makeABCD('2')
    const round: Round = {
      ...createEmptyRound(1),
      questions: [q1, q2]
    }
    // Team A nailed both round questions; team B scored only on an
    // unrelated question (different round, different ids).
    const teamA = makeTeam('A', { 'q-1': 1, 'q-2': 1, 'q-other': 99 })
    const teamB = makeTeam('B', { 'q-other': 100 })
    const ranks = rankTeamsByRound([teamA, teamB], round)
    expect(ranks).toEqual([
      { team: teamA, score: 2, rank: 1 },
      { team: teamB, score: 0, rank: 2 }
    ])
  })
})

describe('totalScore / roundScore', () => {
  it('totalScore sums every value on the team', () => {
    const team = makeTeam('A', { a: 1, b: 2, c: 0, d: 7 })
    expect(totalScore(team)).toBe(10)
  })

  it('roundScore ignores values for questions outside the round', () => {
    const round: Round = {
      ...createEmptyRound(1),
      questions: [makeABCD('1'), makeABCD('2')]
    }
    const team = makeTeam('A', { 'q-1': 3, 'q-2': 4, 'q-99': 99 })
    expect(roundScore(team, round)).toBe(7)
  })
})

describe('slideId', () => {
  it('produces stable per-slide keys', () => {
    const round = createEmptyRound(1)
    const q = makeABCD('x')
    expect(slideId({ kind: 'round-intro', round })).toBe(`round-intro:${round.id}`)
    expect(slideId({ kind: 'question', round, question: q, questionIndex: 0 })).toBe(
      `question:${round.id}:${q.id}`
    )
    expect(slideId({ kind: 'leaderboard', teams: [] })).toBe('leaderboard')
    expect(slideId({ kind: 'final', teams: [] })).toBe('final')
  })
})

describe('expandQuizToSlides', () => {
  function quizWithOneRound(opts?: { withRules?: boolean; withRepeat?: boolean }): Quiz {
    const round: Round = {
      ...createEmptyRound(1),
      rules: opts?.withRules ? ['Сидеть тихо', 'Не подглядывать'] : [],
      questions: [makeABCD('a'), makeABCD('b')],
      showRepeatBlock: opts?.withRepeat ?? false
    }
    return {
      ...createEmptyQuiz('T'),
      rounds: [round]
    }
  }

  it('plan ends with a single final slide', () => {
    const slides = expandQuizToSlides(quizWithOneRound())
    expect(slides[slides.length - 1]?.kind).toBe('final')
  })

  it('does NOT auto-insert a round-end slide (Stage 10d removed it)', () => {
    const slides = expandQuizToSlides(quizWithOneRound())
    expect(slides.find((s) => s.kind === 'round-end')).toBeUndefined()
  })

  it('emits round-intro, every question, then every answer, then final', () => {
    const slides = expandQuizToSlides(quizWithOneRound())
    expect(slides.map((s) => s.kind)).toEqual([
      'round-intro',
      'question',
      'question',
      'round-collect',
      'answer',
      'answer',
      'final'
    ])
  })

  it('inserts the rules slide only when the round has rules', () => {
    const withRules = expandQuizToSlides(quizWithOneRound({ withRules: true }))
    const noRules = expandQuizToSlides(quizWithOneRound({ withRules: false }))
    expect(withRules.some((s) => s.kind === 'round-rules')).toBe(true)
    expect(noRules.some((s) => s.kind === 'round-rules')).toBe(false)
  })

  it('inserts a round-repeat slide only when showRepeatBlock is true', () => {
    const withRepeat = expandQuizToSlides(quizWithOneRound({ withRepeat: true }))
    const noRepeat = expandQuizToSlides(quizWithOneRound({ withRepeat: false }))
    expect(withRepeat.some((s) => s.kind === 'round-repeat')).toBe(true)
    expect(noRepeat.some((s) => s.kind === 'round-repeat')).toBe(false)
  })

  it('handles a quiz with no rounds (only the final slide)', () => {
    const quiz: Quiz = { ...createEmptyQuiz('T'), rounds: [] }
    const slides = expandQuizToSlides(quiz)
    expect(slides.map((s) => s.kind)).toEqual(['final'])
  })
})

describe('LEADERBOARD_PAGE_SIZE', () => {
  it('is exported and equals 8', () => {
    // Codified so changing it forces re-reading the layout-tier math.
    expect(LEADERBOARD_PAGE_SIZE).toBe(8)
  })
})

