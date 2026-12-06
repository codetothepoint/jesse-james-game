// The phone's memory for the game (specs/06-architecture.md A-01). Every name starts with jjg-,
// since the game shares its web origin with another app (ADR-0004 R-2). Storage can be refused
// (private browsing, a full disk, a browser setting); the game then runs on without it.

export const MUSIC_KEY = 'jjg-music'

// A-01: 'off' means off; anything else, or nothing stored, means on.
export function loadMusicOn(storage: Storage | null = safeStorage()): boolean {
  try {
    return storage?.getItem(MUSIC_KEY) !== 'off'
  } catch {
    return true
  }
}

export function saveMusicOn(on: boolean, storage: Storage | null = safeStorage()): void {
  try {
    storage?.setItem(MUSIC_KEY, on ? 'on' : 'off')
  } catch {
    // A-01: refused; the choice holds for this session only.
  }
}

function safeStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}
