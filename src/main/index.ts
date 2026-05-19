import { app, BrowserWindow, protocol, session, shell } from 'electron'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { registerIpcHandlers } from './ipc'
import { registerMediaProtocol } from './media'
import { ensureDataDirs } from './storage'

// Must run before app.whenReady — declares the scheme so the renderer
// treats media:// URLs as standard, secure, and CSP-eligible.
protocol.registerSchemesAsPrivileged([
  { scheme: 'media', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, bypassCSP: false } }
])

const __dirname = fileURLToPath(new URL('.', import.meta.url))

const isDev = !!process.env['ELECTRON_RENDERER_URL']

function installCsp(): void {
  const devCsp =
    "default-src 'self' http://localhost:5173 ws://localhost:5173; " +
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' http://localhost:5173; " +
    "style-src 'self' 'unsafe-inline' http://localhost:5173; " +
    "img-src 'self' data: media: file: blob: http://localhost:5173; " +
    "media-src 'self' media: file: blob:; " +
    "font-src 'self' data: http://localhost:5173; " +
    "connect-src 'self' http://localhost:5173 ws://localhost:5173;"

  const prodCsp =
    "default-src 'self'; " +
    "script-src 'self'; " +
    "style-src 'self' 'unsafe-inline'; " +
    "img-src 'self' data: media: file: blob:; " +
    "media-src 'self' media: file: blob:; " +
    "font-src 'self' data:;"

  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [isDev ? devCsp : prodCsp]
      }
    })
  })
}

let mainWindow: BrowserWindow | null = null

function createMainWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1100,
    minHeight: 720,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#0f0f12',
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
    mainWindow.webContents.openDevTools({ mode: 'right' })
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(async () => {
  await ensureDataDirs()
  registerIpcHandlers()
  registerMediaProtocol()
  installCsp()
  createMainWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
