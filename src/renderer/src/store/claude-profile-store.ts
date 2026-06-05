import { create } from 'zustand'

/** A named Claude Code account: a profile pointing at an alternate config
 *  directory (CLAUDE_CONFIG_DIR). Definitions live in the main process
 *  (preferences.json); this store mirrors them for the renderer. */
export interface ClaudeProfile {
  id: string
  name: string
  configDir: string
}

const LAST_PROFILE_KEY = 'clave-last-claude-profile'

function loadLastProfileId(): string | null {
  try {
    return localStorage.getItem(LAST_PROFILE_KEY)
  } catch {
    return null
  }
}

interface ClaudeProfileState {
  profiles: ClaudeProfile[]
  loaded: boolean
  /** Last profile picked when starting a Claude session, so Cmd+N can repeat
   *  it. `null` / '' means the default (~/.claude). */
  lastProfileId: string | null
  loadProfiles: () => Promise<void>
  /** Persist the full list to the main process, then update local state. */
  setProfiles: (profiles: ClaudeProfile[]) => Promise<void>
  setLastProfileId: (id: string | null) => void
  /** Resolve the configDir for a profile id (empty string → default). */
  configDirFor: (id: string | null | undefined) => string | undefined
}

export const useClaudeProfileStore = create<ClaudeProfileState>((set, get) => ({
  profiles: [],
  loaded: false,
  lastProfileId: loadLastProfileId(),

  loadProfiles: async () => {
    try {
      const profiles = (await window.electronAPI?.listClaudeProfiles?.()) ?? []
      set({ profiles, loaded: true })
    } catch (err) {
      console.error('Failed to load Claude profiles:', err)
      set({ loaded: true })
    }
  },

  setProfiles: async (profiles) => {
    set({ profiles })
    try {
      await window.electronAPI?.saveClaudeProfiles?.(profiles)
    } catch (err) {
      console.error('Failed to save Claude profiles:', err)
    }
  },

  setLastProfileId: (id) => {
    try {
      if (id) localStorage.setItem(LAST_PROFILE_KEY, id)
      else localStorage.removeItem(LAST_PROFILE_KEY)
    } catch {
      // ignore storage errors
    }
    set({ lastProfileId: id })
  },

  configDirFor: (id) => {
    if (!id) return undefined
    const profile = get().profiles.find((p) => p.id === id)
    return profile?.configDir || undefined
  }
}))
