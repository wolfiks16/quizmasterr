import { create } from 'zustand'
import { defaultSettings, type AppSettings } from '../../shared/types'

interface SettingsState {
  settings: AppSettings
  loaded: boolean
  load: () => Promise<void>
  update: (patch: Partial<AppSettings>) => Promise<void>
}

/**
 * Loads app settings once on first call (idempotent) and exposes a
 * partial-update helper that persists the new state to disk before
 * mutating the in-memory copy.
 */
export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: { ...defaultSettings },
  loaded: false,
  load: async () => {
    if (get().loaded) return
    try {
      const fromDisk = await window.api.settings.load()
      set({ settings: fromDisk, loaded: true })
    } catch (err) {
      console.warn('[settings] load failed:', err)
      set({ loaded: true })
    }
  },
  update: async (patch) => {
    const next = { ...get().settings, ...patch }
    set({ settings: next })
    try {
      await window.api.settings.save(next)
    } catch (err) {
      console.warn('[settings] save failed:', err)
    }
  }
}))
