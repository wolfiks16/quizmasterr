import { contextBridge } from 'electron'

const api = {
  ping: () => 'pong'
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  ;(globalThis as unknown as { api: Api }).api = api
}

export type Api = typeof api
