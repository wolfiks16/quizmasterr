import { useEffect, useRef, useState } from 'react'
import type { ProjectorTimerState } from '../../shared/types'

/**
 * Top-right corner timer overlay on the projector window. The host only
 * sends state on meaningful transitions; we tick the display locally from
 * the wall clock using `deadlineAt` so each second is a smooth update
 * regardless of IPC traffic.
 *
 * Hidden entirely when total === 0 (no timer set).
 */
export default function TimerOverlay(): JSX.Element | null {
  const [state, setState] = useState<ProjectorTimerState | null>(null)
  // Used to force a re-render every second while running so the displayed
  // value derived from (deadlineAt − now) refreshes.
  const [, setNowTick] = useState(0)
  const intervalRef = useRef<number | null>(null)

  // Subscribe to host pushes + initial fetch
  useEffect(() => {
    let mounted = true
    const unsubscribe = window.api.projector.onTimerChange((s) => {
      if (mounted) setState(s)
    })
    void window.api.projector.getTimer().then((s) => {
      if (mounted) setState(s)
    })
    return () => {
      mounted = false
      unsubscribe()
    }
  }, [])

  // Local 1Hz tick while running
  useEffect(() => {
    if (!state?.running) {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      return
    }
    intervalRef.current = window.setInterval(() => {
      setNowTick((n) => n + 1)
    }, 250) // 4× per second so the second-boundary flip looks snappy
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [state?.running])

  if (!state || state.total === 0) return null

  const displayRemaining = state.running && state.deadlineAt != null
    ? Math.max(0, Math.ceil((state.deadlineAt - Date.now()) / 1000))
    : Math.max(0, state.remaining)

  const minutes = Math.floor(displayRemaining / 60)
  const seconds = displayRemaining % 60
  const danger = displayRemaining <= 5 && state.running && displayRemaining > 0
  const finished = displayRemaining === 0

  return (
    <div
      className="pointer-events-none absolute z-20 select-none"
      style={{ top: '2.5cqi', right: '2.5cqi' }}
    >
      <div
        className="font-mono tabular-nums tracking-tight"
        style={{
          background: 'rgba(0, 0, 0, 0.55)',
          color: finished ? '#fca5a5' : danger ? '#fecaca' : '#fafafa',
          padding: '1.2cqi 2.2cqi',
          borderRadius: '1.5cqi',
          border: `0.2cqi solid ${danger || finished ? 'rgba(220,38,38,0.7)' : 'rgba(255,255,255,0.2)'}`,
          backdropFilter: 'blur(8px)',
          fontSize: '6.5cqi',
          fontWeight: 700,
          lineHeight: 1,
          boxShadow: '0 4px 32px rgba(0,0,0,0.45)',
          animation: danger ? 'qm-timer-pulse 1s ease-in-out infinite' : undefined
        }}
      >
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </div>
      <style>{`
        @keyframes qm-timer-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
      `}</style>
    </div>
  )
}
