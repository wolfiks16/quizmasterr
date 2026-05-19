import { contextBridge, ipcRenderer } from 'electron'
import type { ProjectorPayload } from '../shared/slides'
import { Channels } from '../shared/types'
import type { MediaKind, Quiz, QuizMasterApi, Unsubscribe } from '../shared/types'

const api: QuizMasterApi = {
  quiz: {
    list: () => ipcRenderer.invoke(Channels.QuizList),
    load: (id: string) => ipcRenderer.invoke(Channels.QuizLoad, id),
    save: (quiz: Quiz) => ipcRenderer.invoke(Channels.QuizSave, quiz),
    delete: (id: string) => ipcRenderer.invoke(Channels.QuizDelete, id),
    duplicate: (id: string) => ipcRenderer.invoke(Channels.QuizDuplicate, id)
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
    }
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
