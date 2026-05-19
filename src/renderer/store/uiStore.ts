import { create } from 'zustand'

export type Page = 'library' | 'editor' | 'host' | 'settings'

interface UiState {
  page: Page
  activeQuizId: string | null
  setPage: (page: Page) => void
  openEditor: (quizId: string) => void
  openHost: (quizId: string) => void
  backToLibrary: () => void
}

export const useUiStore = create<UiState>((set) => ({
  page: 'library',
  activeQuizId: null,
  setPage: (page) => set({ page }),
  openEditor: (quizId) => set({ page: 'editor', activeQuizId: quizId }),
  openHost: (quizId) => set({ page: 'host', activeQuizId: quizId }),
  backToLibrary: () => set({ page: 'library', activeQuizId: null })
}))
