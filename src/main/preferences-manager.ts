import * as fs from 'fs'
import * as path from 'path'
import { app } from 'electron'

export type AppIcon = 'dark' | 'light' | 'claude'

/** A named Claude Code account: a profile pointing at an alternate config
 *  directory (CLAUDE_CONFIG_DIR). Lets sessions run under different accounts
 *  side by side without flipping a global shell variable. */
export interface ClaudeProfile {
  id: string
  name: string
  /** Absolute path to the Claude config directory (CLAUDE_CONFIG_DIR). */
  configDir: string
}

interface Preferences {
  appIcon: AppIcon
  claudeProfiles: ClaudeProfile[]
}

const DEFAULTS: Preferences = {
  appIcon: 'dark',
  claudeProfiles: []
}

class PreferencesManager {
  private filePath: string
  private cache: Preferences

  constructor() {
    this.filePath = path.join(app.getPath('userData'), 'preferences.json')
    this.cache = this.load()
  }

  private load(): Preferences {
    try {
      const raw = fs.readFileSync(this.filePath, 'utf-8')
      return { ...DEFAULTS, ...JSON.parse(raw) }
    } catch {
      return { ...DEFAULTS }
    }
  }

  private save(): void {
    fs.writeFileSync(this.filePath, JSON.stringify(this.cache, null, 2), 'utf-8')
  }

  get<K extends keyof Preferences>(key: K): Preferences[K] {
    return this.cache[key]
  }

  set<K extends keyof Preferences>(key: K, value: Preferences[K]): void {
    this.cache[key] = value
    this.save()
  }
}

export const preferencesManager = new PreferencesManager()
