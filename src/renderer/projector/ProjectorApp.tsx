import { useEffect, useRef, useState } from 'react'
import type { ProjectorPayload } from '../../shared/slides'
import SlideRenderer from '../components/slides/SlideRenderer'
import TimerOverlay from './TimerOverlay'

export default function ProjectorApp(): JSX.Element {
  const [payload, setPayload] = useState<ProjectorPayload | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)

  // Slide updates from main
  useEffect(() => {
    let mounted = true
    const unsubscribe = window.api.projector.onUpdate((p) => {
      if (!mounted) return
      setPayload(p)
    })
    window.api.projector
      .getCurrent()
      .then((current) => {
        if (mounted && current) setPayload(current)
      })
      .finally(() => {
        window.api.projector.notifyReady().catch(() => {})
      })
    return () => {
      mounted = false
      unsubscribe()
    }
  }, [])

  // Esc closes the projector window
  useEffect(() => {
    const handler = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        window.api.projector.close().catch(() => {})
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Media remote control — finds the first audio/video element on the slide
  useEffect(() => {
    return window.api.projector.onMediaCommand((action) => {
      const el = stageRef.current?.querySelector<HTMLMediaElement>('audio, video')
      if (!el) return
      switch (action) {
        case 'play':
          void el.play().catch(() => {})
          break
        case 'pause':
          el.pause()
          break
        case 'stop':
          el.pause()
          el.currentTime = 0
          break
      }
    })
  }, [])

  if (!payload) {
    return (
      <div className="grid h-screen w-screen place-items-center bg-black text-neutral-700">
        <div className="text-center">
          <div className="font-display text-4xl tracking-widest">QUIZMASTER</div>
          <div className="mt-2 text-sm uppercase tracking-[0.4em]">Projector ready</div>
          <div className="mt-6 text-xs text-neutral-600">Esc — закрыть окно</div>
        </div>
      </div>
    )
  }

  return (
    <div ref={stageRef} className="flex h-screen w-screen items-center justify-center bg-black">
      {/*
       * Wrapper sizes itself as the largest 16:9 box that fits in the
       * window (letterboxes on non-16:9 displays). containerType:inline-size
       * gives the TimerOverlay a cqi context that matches the slide's
       * actual visible bounds — so the overlay sits at the slide's corner,
       * not the window's corner.
       */}
      <div
        className="relative"
        style={{
          aspectRatio: '16 / 9',
          width: 'min(100vw, calc(100vh * 16 / 9))',
          containerType: 'inline-size'
        }}
      >
        <SlideRenderer
          slide={payload.slide}
          theme={payload.theme}
          quizId={payload.quizId}
        />
        {/*
         * Overlay only appears on question slides — answer reveals,
         * round intros, leaderboards etc. shouldn't carry a countdown.
         */}
        {payload.slide.kind === 'question' && <TimerOverlay />}
      </div>
    </div>
  )
}
