import { ipcMain } from 'electron'
import { Channels } from '../shared/types'
import type { Quiz } from '../shared/types'
import { deleteQuiz, duplicateQuiz, listQuizzes, loadQuiz, saveQuiz } from './storage'

export function registerIpcHandlers(): void {
  ipcMain.handle(Channels.QuizList, async () => listQuizzes())
  ipcMain.handle(Channels.QuizLoad, async (_event, id: string) => loadQuiz(id))
  ipcMain.handle(Channels.QuizSave, async (_event, quiz: Quiz) => saveQuiz(quiz))
  ipcMain.handle(Channels.QuizDelete, async (_event, id: string) => deleteQuiz(id))
  ipcMain.handle(Channels.QuizDuplicate, async (_event, id: string) => duplicateQuiz(id))
}
