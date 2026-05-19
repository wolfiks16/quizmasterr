// Domain types shared between main, preload, and renderer processes.
// Keep this file pure data — no imports of electron or Node APIs.

export interface Theme {
  bgColor: string
  accentColor: string
  textColor: string
  fontFamily: string
  decorations?: 'circles' | 'none'
}

export type QuestionType = 'abcd' | 'open' | 'media' | 'placeholder'

export interface BaseQuestion {
  id: string
  type: QuestionType
  text: string
  /** Overrides Round.pointsPerQuestion when set. */
  points: number
  /** Fun-fact revealed on the answer slide. */
  fact?: string
  /** Hint shown alongside the question (emoji / genre / era). */
  hint?: string
}

export interface ABCDQuestion extends BaseQuestion {
  type: 'abcd'
  options: string[]
  correctIndex: number
}

export interface OpenQuestion extends BaseQuestion {
  type: 'open'
  correctAnswer: string
  acceptableAnswers?: string[]
}

export interface MediaQuestion extends BaseQuestion {
  type: 'media'
  /** Path relative to the quiz's media/ folder. */
  questionMediaPath?: string
  /** Path relative to the quiz's media/ folder, played on the answer slide. */
  answerMediaPath?: string
  correctAnswer: string
}

export interface PlaceholderQuestion extends BaseQuestion {
  type: 'placeholder'
  /** Instruction shown to the host (not to the audience). */
  instruction: string
}

export type Question = ABCDQuestion | OpenQuestion | MediaQuestion | PlaceholderQuestion

export interface Round {
  id: string
  num: number
  title: string
  emoji?: string
  color: string
  description?: string
  pointsPerQuestion: number
  rules: string[]
  questions: Question[]
  showRepeatBlock: boolean
}

export interface Team {
  id: string
  name: string
  color?: string
  /** questionId → points awarded. */
  scores: Record<string, number>
}

export interface Quiz {
  id: string
  title: string
  description?: string
  theme: Theme
  rounds: Round[]
  teams: Team[]
  createdAt: string
  updatedAt: string
}

/** Lightweight metadata used by the Library grid. */
export interface QuizSummary {
  id: string
  title: string
  description?: string
  roundCount: number
  questionCount: number
  updatedAt: string
  createdAt: string
  themeAccent: string
}

/** IPC channel names — centralized to avoid string typos. */
export const Channels = {
  QuizList: 'quiz:list',
  QuizLoad: 'quiz:load',
  QuizSave: 'quiz:save',
  QuizDelete: 'quiz:delete',
  QuizDuplicate: 'quiz:duplicate',
  MediaPick: 'media:pick',
  MediaSave: 'media:save',
  ProjectorOpen: 'projector:open',
  ProjectorClose: 'projector:close',
  ProjectorIsOpen: 'projector:is-open',
  ProjectorSend: 'projector:send',
  ProjectorGetCurrent: 'projector:get-current',
  ProjectorNotifyReady: 'projector:notify-ready',
  /** Main → renderer broadcast: projector window opened/closed. */
  ProjectorStatusEvent: 'projector:status',
  /** Main → projector renderer broadcast: new slide payload. */
  ProjectorUpdateEvent: 'projector:update'
} as const

export type MediaKind = 'image' | 'audio' | 'video'

export interface MediaPickResult {
  path: string
  name: string
}

export type Unsubscribe = () => void

// Type-only forward import — does not create a runtime cycle since it's erased.
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import type { ProjectorPayload } from './slides'

/** Shape of the API exposed by preload to the renderer. */
export interface QuizMasterApi {
  quiz: {
    list: () => Promise<QuizSummary[]>
    load: (id: string) => Promise<Quiz | null>
    save: (quiz: Quiz) => Promise<void>
    delete: (id: string) => Promise<void>
    duplicate: (id: string) => Promise<QuizSummary>
  }
  media: {
    /** Open a native file dialog filtered by kinds. Returns null if cancelled. */
    pick: (kinds: MediaKind[]) => Promise<MediaPickResult | null>
    /** Copy a picked file into the quiz's media folder. Returns the relative filename. */
    save: (quizId: string, sourcePath: string) => Promise<string>
  }
  projector: {
    /** Open the projector window (positions on a non-primary display if any). */
    open: () => Promise<{ isOpen: boolean }>
    close: () => Promise<{ isOpen: boolean }>
    isOpen: () => Promise<boolean>
    /** Push a new slide to the projector. */
    send: (payload: ProjectorPayload) => Promise<void>
    /** Projector renderer asks main for the last payload after it mounts. */
    getCurrent: () => Promise<ProjectorPayload | null>
    /** Projector renderer tells main "I'm mounted, send me the current slide". */
    notifyReady: () => Promise<void>
    /** Host renderer: subscribe to projector open/close state. */
    onStatusChange: (cb: (isOpen: boolean) => void) => Unsubscribe
    /** Projector renderer: subscribe to new slide payloads. */
    onUpdate: (cb: (payload: ProjectorPayload | null) => void) => Unsubscribe
  }
}
