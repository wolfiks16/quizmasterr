import { ipcMain } from 'electron'
import { Channels } from '../shared/types'
import type { MediaKind, Quiz } from '../shared/types'
import { pickMedia, saveMedia } from './media'
import { deleteQuiz, duplicateQuiz, listQuizzes, loadQuiz, saveQuiz } from './storage'

export function registerIpcHandlers(): void {
  ipcMain.handle(Channels.QuizList, async () => listQuizzes())
  ipcMain.handle(Channels.QuizLoad, async (_event, id: string) => loadQuiz(id))
  ipcMain.handle(Channels.QuizSave, async (_event, quiz: Quiz) => saveQuiz(quiz))
  ipcMain.handle(Channels.QuizDelete, async (_event, id: string) => deleteQuiz(id))
  ipcMain.handle(Channels.QuizDuplicate, async (_event, id: string) => duplicateQuiz(id))
  ipcMain.handle(Channels.MediaPick, async (_event, kinds: MediaKind[]) => pickMedia(kinds))
  ipcMain.handle(
    Channels.MediaSave,
    async (_event, quizId: string, sourcePath: string) => saveMedia(quizId, sourcePath)
  )
}
