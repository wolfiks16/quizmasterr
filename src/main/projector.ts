import { BrowserWindow, screen, webContents } from 'electron'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { ProjectorPayload } from '../shared/slides'
import { Channels, type MediaAction, type ProjectorTimerState } from '../shared/types'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

let projectorWindow: BrowserWindow | null = null
let lastPayload: ProjectorPayload | null = null
let lastTimerState: ProjectorTimerState | null = null

export function isProjectorOpen(): boolean {
  return projectorWindow !== null && !projectorWindow.isDestroyed()
}

export function getCurrentPayload(): ProjectorPayload | null {
  return lastPayload
}

export function getCurrentTimerState(): ProjectorTimerState | null {
  return lastTimerState
}

export async function openProjector(): Promise<void> {
  if (isProjectorOpen()) {
    projectorWindow?.focus()
    return
  }

  const target = pickTargetDisplay()
  projectorWindow = new BrowserWindow({
    x: target.bounds.x,
    y: target.bounds.y,
    width: target.bounds.width,
    height: target.bounds.height,
    frame: false,
    show: false,
    autoHideMenuBar: true,
    fullscreen: true,
    backgroundColor: '#000000',
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  projectorWindow.removeMenu()
  projectorWindow.setMenuBarVisibility(false)

  projectorWindow.on('ready-to-show', () => {
    projectorWindow?.show()
    broadcastStatus(true)
  })

  projectorWindow.on('closed', () => {
    projectorWindow = null
    broadcastStatus(false)
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    await projectorWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}/projector.html`)
  } else {
    await projectorWindow.loadFile(join(__dirname, '../renderer/projector.html'))
  }
}

export function closeProjector(): void {
  if (!projectorWindow || projectorWindow.isDestroyed()) {
    projectorWindow = null
    return
  }
  projectorWindow.close()
  // 'closed' event handler will null the ref and broadcast.
}

export function sendToProjector(payload: ProjectorPayload): void {
  lastPayload = payload
  if (!isProjectorOpen()) return
  projectorWindow?.webContents.send(Channels.ProjectorUpdateEvent, payload)
}

export function sendMediaCommand(action: MediaAction): void {
  if (!isProjectorOpen()) return
  projectorWindow?.webContents.send(Channels.ProjectorMediaEvent, action)
}

export function sendTimerState(state: ProjectorTimerState): void {
  lastTimerState = state
  if (!isProjectorOpen()) return
  projectorWindow?.webContents.send(Channels.ProjectorTimerEvent, state)
}

export function replayTimerStateTo(wc: Electron.WebContents): void {
  if (lastTimerState) wc.send(Channels.ProjectorTimerEvent, lastTimerState)
}

function pickTargetDisplay(): Electron.Display {
  const displays = screen.getAllDisplays()
  if (displays.length <= 1) return screen.getPrimaryDisplay()
  const primary = screen.getPrimaryDisplay()
  return displays.find((d) => d.id !== primary.id) ?? primary
}

function broadcastStatus(isOpen: boolean): void {
  // All renderer windows (host + projector) see the status; UIs that
  // don't care simply ignore the event.
  for (const wc of webContents.getAllWebContents()) {
    if (wc.isDestroyed()) continue
    wc.send(Channels.ProjectorStatusEvent, isOpen)
  }
}
