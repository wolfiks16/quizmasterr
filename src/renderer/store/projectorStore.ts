import { useEffect } from 'react'
import { create } from 'zustand'

interface ProjectorState {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
}

export const useProjectorStore = create<ProjectorState>((set) => ({
  isOpen: false,
  setIsOpen: (isOpen) => set({ isOpen })
}))

/**
 * Mount once near the app root. Subscribes to status events from the main
 * process and primes initial state by asking main on mount.
 */
export function useProjectorStatusSync(): void {
  const setIsOpen = useProjectorStore((s) => s.setIsOpen)
  useEffect(() => {
    let mounted = true
    window.api.projector
      .isOpen()
      .then((open) => {
        if (mounted) setIsOpen(open)
      })
      .catch(() => {})
    const unsubscribe = window.api.projector.onStatusChange((open) => {
      if (mounted) setIsOpen(open)
    })
    return () => {
      mounted = false
      unsubscribe()
    }
  }, [setIsOpen])
}
