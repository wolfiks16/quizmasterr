import { useEffect } from 'react'
import type { Slide } from '../../shared/slides'
import { teamsWithLiveScores } from '../lib/hostScores'
import { useHostStore } from '../store/hostStore'
import { useProjectorStore } from '../store/projectorStore'

/**
 * Whenever the current slide, the host scores, or the projector status
 * changes, push the active slide to the projector.
 *
 * Slide payloads carry `Team[]`, and the projector renderer reads scores
 * straight off `team.scores`. Since `quiz.teams[*].scores` itself is never
 * mutated during a game, slides built from it would always render zeros —
 * so for any slide that displays team scores, we re-hydrate the teams from
 * the host store before sending.
 */
export function useProjectorAutoPush(): void {
  const quiz = useHostStore((s) => s.quiz)
  const slides = useHostStore((s) => s.slides)
  const currentIndex = useHostStore((s) => s.currentIndex)
  const scores = useHostStore((s) => s.scores)
  const projectorOpen = useProjectorStore((s) => s.isOpen)

  useEffect(() => {
    if (!quiz || !projectorOpen) return
    const slide = slides[currentIndex]
    if (!slide) return
    const enriched = enrichSlideWithLiveScores(slide, scores)
    void window.api.projector.send({ slide: enriched, theme: quiz.theme, quizId: quiz.id })
  }, [quiz, slides, currentIndex, scores, projectorOpen])
}

/**
 * Replace the `teams` array on any team-bearing slide with one whose `scores`
 * field reflects the host's live state. No-op for slides without teams.
 */
export function enrichSlideWithLiveScores(
  slide: Slide,
  scores: Record<string, Record<string, number>>
): Slide {
  switch (slide.kind) {
    case 'round-end':
      return { ...slide, teams: teamsWithLiveScores(slide.teams, scores) }
    case 'leaderboard':
    case 'final':
      return { ...slide, teams: teamsWithLiveScores(slide.teams, scores) }
    default:
      return slide
  }
}
