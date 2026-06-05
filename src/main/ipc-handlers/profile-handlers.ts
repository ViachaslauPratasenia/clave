import { ipcMain } from 'electron'
import { preferencesManager, type ClaudeProfile } from '../preferences-manager'

/** Keep only well-formed profile records crossing the IPC boundary, so the
 *  preferences file never accumulates garbage from a buggy renderer. */
function sanitize(list: unknown): ClaudeProfile[] {
  if (!Array.isArray(list)) return []
  return list
    .filter(
      (p): p is ClaudeProfile =>
        !!p &&
        typeof p === 'object' &&
        typeof (p as ClaudeProfile).id === 'string' &&
        typeof (p as ClaudeProfile).name === 'string' &&
        typeof (p as ClaudeProfile).configDir === 'string'
    )
    .map((p) => ({ id: p.id, name: p.name, configDir: p.configDir }))
}

export function registerProfileHandlers(): void {
  ipcMain.handle('profiles:list', () => {
    return preferencesManager.get('claudeProfiles')
  })

  ipcMain.handle('profiles:save', (_event, list: unknown) => {
    const profiles = sanitize(list)
    preferencesManager.set('claudeProfiles', profiles)
    return profiles
  })
}
