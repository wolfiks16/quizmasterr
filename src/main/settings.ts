import { existsSync } from 'node:fs'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { defaultSettings, type AppSettings } from '../shared/types'
import { dataRoot } from './paths'

function settingsFile(): string {
  return join(dataRoot(), 'settings.json')
}

/**
 * Load app-wide settings from disk, merging missing fields with defaults so
 * older saves keep working when new options are added. Returns the default
 * object if the file doesn't exist or is corrupt.
 */
export async function loadSettings(): Promise<AppSettings> {
  const path = settingsFile()
  if (!existsSync(path)) return { ...defaultSettings }
  try {
    const raw = await readFile(path, 'utf-8')
    const parsed = JSON.parse(raw) as Partial<AppSettings>
    return { ...defaultSettings, ...parsed }
  } catch (err) {
    console.warn('[settings] load failed, falling back to defaults:', err)
    return { ...defaultSettings }
  }
}

/** Atomic save via tmp + rename. */
export async function saveSettings(settings: AppSettings): Promise<void> {
  await mkdir(dataRoot(), { recursive: true })
  const path = settingsFile()
  const tmp = `${path}.tmp`
  await writeFile(tmp, JSON.stringify(settings, null, 2), 'utf-8')
  await rename(tmp, path)
}
