import { contextBridge, ipcRenderer } from 'electron'
import { Channels } from '../shared/types'
import type { MediaKind, Quiz, QuizMasterApi } from '../shared/types'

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
