import { useEffect, useState } from 'react'
import type { ProjectorPayload } from '../../shared/slides'
import SlideRenderer from '../components/slides/SlideRenderer'

export default function ProjectorApp(): JSX.Element {
  const [payload, setPayload] = useState<ProjectorPayload | null>(null)

  useEffect(() => {
    let mounted = true
    const unsubscribe = window.api.projector.onUpdate((p) => {
      if (!mounted) return
      setPayload(p)
    })
    // Pull whatever the main process is currently holding, then signal ready
    // so any payload sent before we mounted is replayed.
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

  if (!payload) {
    return (
      <div className="grid h-screen w-screen place-items-center bg-black text-neutral-700">
        <div className="text-center">
          <div className="font-display text-4xl tracking-widest">QUIZMASTER</div>
          <div className="mt-2 text-sm uppercase tracking-[0.4em]">Projector ready</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-black">
      <div className="h-full w-full">
        <SlideRenderer
          slide={payload.slide}
          theme={payload.theme}
          quizId={payload.quizId}
        />
      </div>
    </div>
  )
}
