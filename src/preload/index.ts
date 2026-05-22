import { contextBridge, ipcRenderer } from 'electron'
import type { Session } from '../shared/session'
import type { ProjectorPayload } from '../shared/slides'
import { Channels } from '../shared/types'
import type {
  AppSettings,
  LiveScores,
  MediaAction,
  MediaKind,
  ProjectorTimerState,
  Quiz,
  QuizMasterApi,
  Unsubscribe
} from '../shared/types'

const api: QuizMasterApi = {
  quiz: {
    list: () => ipcRenderer.invoke(Channels.QuizList),
    load: (id: string) => ipcRenderer.invoke(Channels.QuizLoad, id),
    save: (quiz: Quiz) => ipcRenderer.invoke(Channels.QuizSave, quiz),
    delete: (id: string) => ipcRenderer.invoke(Channels.QuizDelete, id),
    duplicate: (id: string) => ipcRenderer.invoke(Channels.QuizDuplicate, id),
    export: (id: string) => ipcRenderer.invoke(Channels.QuizExport, id),
    import: () => ipcRenderer.invoke(Channels.QuizImport)
  },
  media: {
    pick: (kinds: MediaKind[]) => ipcRenderer.invoke(Channels.MediaPick, kinds),
    save: (quizId: string, sourcePath: string) =>
      ipcRenderer.invoke(Channels.MediaSave, quizId, sourcePath)
  },
  projector: {
    open: () => ipcRenderer.invoke(Channels.ProjectorOpen),
    close: () => ipcRenderer.invoke(Channels.ProjectorClose),
    isOpen: () => ipcRenderer.invoke(Channels.ProjectorIsOpen),
    send: (payload: ProjectorPayload) => ipcRenderer.invoke(Channels.ProjectorSend, payload),
    getCurrent: () => ipcRenderer.invoke(Channels.ProjectorGetCurrent),
    notifyReady: () => ipcRenderer.invoke(Channels.ProjectorNotifyReady),
    onStatusChange: (cb: (isOpen: boolean) => void): Unsubscribe => {
      const handler = (_: Electron.IpcRendererEvent, isOpen: boolean): void => cb(isOpen)
      ipcRenderer.on(Channels.ProjectorStatusEvent, handler)
      return () => {
        ipcRenderer.off(Channels.ProjectorStatusEvent, handler)
      }
    },
    onUpdate: (cb: (payload: ProjectorPayload | null) => void): Unsubscribe => {
      const handler = (
        _: Electron.IpcRendererEvent,
        payload: ProjectorPayload | null
      ): void => cb(payload)
      ipcRenderer.on(Channels.ProjectorUpdateEvent, handler)
      return () => {
        ipcRenderer.off(Channels.ProjectorUpdateEvent, handler)
      }
    },
    mediaControl: (action: MediaAction) =>
      ipcRenderer.invoke(Channels.ProjectorMediaControl, action),
    onMediaCommand: (cb: (action: MediaAction) => void): Unsubscribe => {
      const handler = (_: Electron.IpcRendererEvent, action: MediaAction): void => cb(action)
      ipcRenderer.on(Channels.ProjectorMediaEvent, handler)
      return () => {
        ipcRenderer.off(Channels.ProjectorMediaEvent, handler)
      }
    },
    sendTimer: (state: ProjectorTimerState) =>
      ipcRenderer.invoke(Channels.ProjectorSendTimer, state),
    getTimer: () => ipcRenderer.invoke(Channels.ProjectorGetTimer),
    onTimerChange: (cb: (state: ProjectorTimerState | null) => void): Unsubscribe => {
      const handler = (
        _: Electron.IpcRendererEvent,
        state: ProjectorTimerState | null
      ): void => cb(state)
      ipcRenderer.on(Channels.ProjectorTimerEvent, handler)
      return () => {
        ipcRenderer.off(Channels.ProjectorTimerEvent, handler)
      }
    }
  },
  session: {
    save: (session: Session) => ipcRenderer.invoke(Channels.SessionSave, session),
    load: (quizId: string) => ipcRenderer.invoke(Channels.SessionLoad, quizId),
    delete: (quizId: string) => ipcRenderer.invoke(Channels.SessionDelete, quizId)
  },
  results: {
    exportXlsx: (quiz: Quiz, scores: LiveScores) =>
      ipcRenderer.invoke(Channels.ResultsExportXlsx, quiz, scores)
  },
  settings: {
    load: () => ipcRenderer.invoke(Channels.SettingsLoad),
    save: (settings: AppSettings) => ipcRenderer.invoke(Channels.SettingsSave, settings)
  },
  shell: {
    openPath: (target: string) => ipcRenderer.invoke(Channels.ShellOpenPath, target)
  },
  app: {
    info: () => ipcRenderer.invoke(Channels.AppInfo)
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  ;(globalThis as unknown as { api: QuizMasterApi }).api = api
}
