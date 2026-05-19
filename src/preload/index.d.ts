import type { QuizMasterApi } from '../shared/types'

declare global {
  interface Window {
    api: QuizMasterApi
  }
}

export {}
