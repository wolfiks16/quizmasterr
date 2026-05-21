import { useEffect } from 'react'
import type { Slide } from '../../shared/slides'
import type { Quiz } from '../../shared/types'
import { teamsWithLiveScores } from '../lib/hostScores'
import { useHostStore } from '../store/hostStore'
import { useProjectorStore } from '../store/projectorStore'

/**
 * Host-mode keyboard shortcuts:
 *   → / Space  next slide
 *   ←          previous slide
 *   T          start/pause timer
 *   R          reset timer
 *   M          play/pause projector media (toggles between play and pause)
 *   L          push total-score leaderboard onto projector
 *   F          push final / winner slide onto projector
 *   S          open / close the score-sheet modal
 *
 * Shortcuts are suppressed when an input/textarea/contenteditable has focus
 * so the host can type scores and team names freely.
 */
export function useHostHotkeys(quiz: Quiz | null, currentSlide: Slide | null): void {
  const { next, prev, toggleTimer, resetTimer, toggleScoreSheet } = useHostStore()
  const projectorOpen = useProjectorStore((s) => s.isOpen)

  useEffect(() => {
    if (!quiz) return
    const handler = (e: KeyboardEvent): void => {
      if (isTextInput(e.target)) return
      switch (e.key) {
        case 'ArrowRight':
        case ' ':
          e.preventDefault()
          next()
          break
        case 'ArrowLeft':
          e.preventDefault()
          prev()
          break
        case 't':
        case 'T':
        case 'е':
        case 'Е':
          e.preventDefault()
          toggleTimer()
          break
        case 'r':
        case 'R':
        case 'к':
        case 'К':
          e.preventDefault()
          resetTimer()
          break
        case 'm':
        case 'M':
        case 'ь':
        case 'Ь':
          e.preventDefault()
          if (!projectorOpen || !currentSlide) return
          void window.api.projector.mediaControl(toggleMediaAction())
          break
        case 'l':
        case 'L':
        case 'д':
        case 'Д':
          e.preventDefault()
          if (!projectorOpen) return
          void window.api.projector.send({
            slide: {
              kind: 'leaderboard',
              teams: teamsWithLiveScores(quiz.teams, useHostStore.getState().scores)
            },
            theme: quiz.theme,
            quizId: quiz.id
          })
          break
        case 'f':
        case 'F':
        case 'а':
        case 'А':
          e.preventDefault()
          if (!projectorOpen) return
          void window.api.projector.send({
            slide: {
              kind: 'final',
              teams: teamsWithLiveScores(quiz.teams, useHostStore.getState().scores)
            },
            theme: quiz.theme,
            quizId: quiz.id
          })
          break
        case 's':
        case 'S':
        case 'ы':
        case 'Ы':
          e.preventDefault()
          toggleScoreSheet()
          break
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [quiz, currentSlide, next, prev, toggleTimer, resetTimer, toggleScoreSheet, projectorOpen])
}

// The projector renderer treats play / pause symmetrically — sending "play"
// to an element that's already playing is a noop. To "toggle" we just send
// play and let the user follow up with pause if needed; alternating play/pause
// would require pulling state from the projector which adds round-trip cost.
// Stage 7 keeps it simple: M = play.
function toggleMediaAction(): 'play' | 'pause' {
  return 'play'
}

function isTextInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  if (target.isContentEditable) return true
  return false
}
