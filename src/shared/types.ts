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
  /**
   * Optional per-question timer duration (seconds). Overrides
   * Round.secondsPerQuestion when set to a positive value. 0 or undefined
   * means "use the round preset".
   */
  seconds?: number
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
  /**
   * Default countdown duration (seconds) preset on the host's timer when a
   * question slide in this round is shown. 0 means no preset — host can
   * still set a timer manually.
   */
  secondsPerQuestion?: number
  /**
   * Seconds to wait after a question slide appears before auto-starting
   * the countdown. 0 means the host has to start it manually. Only takes
   * effect when secondsPerQuestion > 0.
   */
  autoStartDelay?: number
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
  QuizExport: 'quiz:export',
  QuizImport: 'quiz:import',
  ResultsExportXlsx: 'results:export-xlsx',
  MediaPick: 'media:pick',
  MediaSave: 'media:save',
  ProjectorOpen: 'projector:open',
  ProjectorClose: 'projector:close',
  ProjectorIsOpen: 'projector:is-open',
  ProjectorSend: 'projector:send',
  ProjectorGetCurrent: 'projector:get-current',
  ProjectorNotifyReady: 'projector:notify-ready',
  ProjectorMediaControl: 'projector:media-control',
  ProjectorSendTimer: 'projector:send-timer',
  ProjectorGetTimer: 'projector:get-timer',
  /** Main → renderer broadcast: projector window opened/closed. */
  ProjectorStatusEvent: 'projector:status',
  /** Main → projector renderer broadcast: new slide payload. */
  ProjectorUpdateEvent: 'projector:update',
  /** Main → projector renderer broadcast: play/pause/stop media on current slide. */
  ProjectorMediaEvent: 'projector:media',
  /** Main → projector renderer broadcast: timer state changed (start/pause/reset). */
  ProjectorTimerEvent: 'projector:timer',
  SessionSave: 'session:save',
  SessionLoad: 'session:load',
  SessionDelete: 'session:delete',
  SettingsLoad: 'settings:load',
  SettingsSave: 'settings:save',
  ShellOpenPath: 'shell:open-path',
  AppInfo: 'app:info'
} as const

export type MediaAction = 'play' | 'pause' | 'stop'

/**
 * Timer state pushed from host → projector. The projector window ticks its
 * own display from the wall clock, so the host only sends snapshots when
 * something meaningful changes (start, pause, reset, duration change).
 *
 *   running=true  → projector counts down from `deadlineAt`
 *   running=false → projector freezes display at `remaining`
 *   total=0       → projector hides the overlay entirely
 */
export interface ProjectorTimerState {
  /** User-selected duration in seconds. 0 means no timer set; hide overlay. */
  total: number
  /** Frozen remaining seconds — used when running=false. */
  remaining: number
  running: boolean
  /**
   * Wall-clock ms (Date.now()) at which the timer reaches zero.
   * Null when not running. Both windows share the same V8 clock so no
   * server-time negotiation is needed.
   */
  deadlineAt: number | null
}

export type MediaKind = 'image' | 'audio' | 'video'

export interface MediaPickResult {
  path: string
  name: string
}

export interface QuizExportResult {
  /** Absolute path of the written .qmpack file. */
  path: string
  /** Final size of the package, in bytes. */
  bytes: number
  /** Number of media files inlined. */
  mediaCount: number
}

export interface QuizImportResult {
  /** Summary for the freshly created quiz, with a brand-new id. */
  summary: QuizSummary
  /** Number of media files restored on disk. */
  mediaCount: number
}

export interface ResultsExportResult {
  /** Absolute path of the written .xlsx file. */
  path: string
  /** Size of the written file, in bytes. */
  bytes: number
}

/** teamId → questionId → points awarded. */
export type LiveScores = Record<string, Record<string, number>>

/**
 * App-wide settings persisted to `<dataRoot>/settings.json`. Kept tiny and
 * additive so older JSON files don't break — any unknown field is ignored
 * and any missing field falls back to the default.
 */
export interface AppSettings {
  /** Open the projector automatically when the host enters live mode. */
  autoOpenProjector: boolean
  /**
   * Skip the "restore session?" confirmation dialog and pick up where the
   * last session left off as soon as Host opens.
   */
  autoRestoreSession: boolean
}

export const defaultSettings: AppSettings = {
  autoOpenProjector: false,
  autoRestoreSession: false
}

export interface AppInfo {
  version: string
  electronVersion: string
  /** process.platform from Node — kept as plain string so the renderer doesn't need @types/node. */
  platform: string
  dataDir: string
}

export type Unsubscribe = () => void

// Type-only forward import — does not create a runtime cycle since it's erased.
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import type { ProjectorPayload } from './slides'
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import type { Session } from './session'

/** Shape of the API exposed by preload to the renderer. */
export interface QuizMasterApi {
  quiz: {
    list: () => Promise<QuizSummary[]>
    load: (id: string) => Promise<Quiz | null>
    save: (quiz: Quiz) => Promise<void>
    delete: (id: string) => Promise<void>
    duplicate: (id: string) => Promise<QuizSummary>
    /**
     * Open a Save dialog and write a self-contained .qmpack file
     * (quiz + inlined media). Returns null if the user cancelled.
     */
    export: (id: string) => Promise<QuizExportResult | null>
    /**
     * Open an Open dialog, read a .qmpack file, and import it as a fresh quiz
     * (with a new id). Returns null if the user cancelled.
     */
    import: () => Promise<QuizImportResult | null>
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
    /** Remote-control the audio/video element on the projector slide. */
    mediaControl: (action: MediaAction) => Promise<void>
    /** Host renderer: push fresh timer state to the projector. */
    sendTimer: (state: ProjectorTimerState) => Promise<void>
    /** Projector renderer: ask main for the last timer state after mount. */
    getTimer: () => Promise<ProjectorTimerState | null>
    /** Host renderer: subscribe to projector open/close state. */
    onStatusChange: (cb: (isOpen: boolean) => void) => Unsubscribe
    /** Projector renderer: subscribe to new slide payloads. */
    onUpdate: (cb: (payload: ProjectorPayload | null) => void) => Unsubscribe
    /** Projector renderer: subscribe to media-control commands. */
    onMediaCommand: (cb: (action: MediaAction) => void) => Unsubscribe
    /** Projector renderer: subscribe to timer-state updates. */
    onTimerChange: (cb: (state: ProjectorTimerState | null) => void) => Unsubscribe
  }
  session: {
    save: (session: Session) => Promise<void>
    load: (quizId: string) => Promise<Session | null>
    delete: (quizId: string) => Promise<void>
  }
  results: {
    /**
     * Open a Save dialog and write a multi-sheet .xlsx with the current
     * leaderboard + per-team / per-question breakdown. The scores map comes
     * from the host renderer (mirrors the live in-memory state).
     */
    exportXlsx: (quiz: Quiz, scores: LiveScores) => Promise<ResultsExportResult | null>
  }
  settings: {
    load: () => Promise<AppSettings>
    save: (settings: AppSettings) => Promise<void>
  }
  shell: {
    /** Open a folder / file in the OS file manager. */
    openPath: (target: string) => Promise<void>
  }
  app: {
    info: () => Promise<AppInfo>
  }
}
