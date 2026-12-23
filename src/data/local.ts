/**
 * Small settings kept in localStorage, apart from the user's records.
 * Storage can be blocked. Then nothing is remembered, but the app still works.
 */
type Key = 'theme' | 'language' | 'last-backup' | 'guide-hidden' | 'no-loans'

export function readLocal(key: Key): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function saveLocal(key: Key, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Not remembered.
  }
}

export function forgetLocal(...keys: Key[]) {
  try {
    keys.forEach((key) => localStorage.removeItem(key))
  } catch {
    // Nothing was stored.
  }
}
