import { app, ipcMain, shell } from 'electron'
import type { Session } from '../shared/session'
import type { ProjectorPayload } from '../shared/slides'
import { Channels } from '../shared/types'
import type {
  AppSettings,
  LiveScores,
  MediaAction,
  MediaKind,
  ProjectorTimerState,
  Quiz
} from '../shared/types'
import { pickMedia, saveMedia } from './media'
import { exportQuiz, importQuiz } from './pack'
import { dataRoot } from './paths'
import { exportResultsXlsx } from './results'
import {
  closeProjector,
  getCurrentPayload,
  getCurrentTimerState,
  isProjectorOpen,
  openProjector,
  replayTimerStateTo,
  sendMediaCommand,
  sendTimerState,
  sendToProjector
} from './projector'
import { deleteSession, loadSession, saveSession } from './sessions'
import { loadSettings, saveSettings } from './settings'
import { deleteQuiz, duplicateQuiz, listQuizzes, loadQuiz, saveQuiz } from './storage'

export function registerIpcHandlers(): void {
  ipcMain.handle(Channels.QuizList, async () => listQuizzes())
  ipcMain.handle(Channels.QuizLoad, async (_event, id: string) => loadQuiz(id))
  ipcMain.handle(Channels.QuizSave, async (_event, quiz: Quiz) => saveQuiz(quiz))
  ipcMain.handle(Channels.QuizDelete, async (_event, id: string) => deleteQuiz(id))
  ipcMain.handle(Channels.QuizDuplicate, async (_event, id: string) => duplicateQuiz(id))
  ipcMain.handle(Channels.QuizExport, async (_event, id: string) => exportQuiz(id))
  ipcMain.handle(Channels.QuizImport, async () => importQuiz())
  ipcMain.handle(Channels.MediaPick, async (_event, kinds: MediaKind[]) => pickMedia(kinds))
  ipcMain.handle(
    Channels.MediaSave,
    async (_event, quizId: string, sourcePath: string) => saveMedia(quizId, sourcePath)
  )

  ipcMain.handle(Channels.ProjectorOpen, async () => {
    await openProjector()
    return { isOpen: isProjectorOpen() }
  })
  ipcMain.handle(Channels.ProjectorClose, async () => {
    closeProjector()
    return { isOpen: isProjectorOpen() }
  })
  ipcMain.handle(Channels.ProjectorIsOpen, async () => isProjectorOpen())
  ipcMain.handle(Channels.ProjectorSend, async (_event, payload: ProjectorPayload) => {
    sendToProjector(payload)
  })
  ipcMain.handle(Channels.ProjectorGetCurrent, async () => getCurrentPayload())
  ipcMain.handle(Channels.ProjectorNotifyReady, async (event) => {
    // When the projector renderer says it has mounted, replay the last
    // payload (and timer state) so it doesn't start blank.
    const payload = getCurrentPayload()
    if (payload) {
      event.sender.send(Channels.ProjectorUpdateEvent, payload)
    }
    replayTimerStateTo(event.sender)
  })
  ipcMain.handle(Channels.ProjectorMediaControl, async (_event, action: MediaAction) => {
    sendMediaCommand(action)
  })
  ipcMain.handle(
    Channels.ProjectorSendTimer,
    async (_event, state: ProjectorTimerState) => sendTimerState(state)
  )
  ipcMain.handle(Channels.ProjectorGetTimer, async () => getCurrentTimerState())

  ipcMain.handle(
    Channels.ResultsExportXlsx,
    async (_event, quiz: Quiz, scores: LiveScores) => exportResultsXlsx(quiz, scores)
  )

  ipcMain.handle(Channels.SessionSave, async (_event, session: Session) => saveSession(session))
  ipcMain.handle(Channels.SessionLoad, async (_event, quizId: string) => loadSession(quizId))
  ipcMain.handle(Channels.SessionDelete, async (_event, quizId: string) => deleteSession(quizId))

  ipcMain.handle(Channels.SettingsLoad, async () => loadSettings())
  ipcMain.handle(Channels.SettingsSave, async (_event, settings: AppSettings) =>
    saveSettings(settings)
  )

  ipcMain.handle(Channels.ShellOpenPath, async (_event, target: string) => {
    await shell.openPath(target)
  })

  ipcMain.handle(Channels.AppInfo, async () => ({
    version: app.getVersion(),
    electronVersion: process.versions.electron ?? 'unknown',
    platform: process.platform,
    dataDir: dataRoot()
  }))
}
