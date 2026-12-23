/** What the user told the Get started card. Kept in this browser only, and not in backups. */
const HIDDEN = 'guide-hidden'
const NO_LOANS = 'no-loans'

function read(key: string) {
  try {
    return localStorage.getItem(key) !== null
  } catch {
    return false
  }
}

function write(key: string) {
  try {
    localStorage.setItem(key, 'yes')
  } catch {
    // Storage is blocked, so the choice lasts until the screen is left.
  }
}

export const isGuideHidden = () => read(HIDDEN)
export const hideGuide = () => write(HIDDEN)
export const hasNoLoans = () => read(NO_LOANS)
export const saveNoLoans = () => write(NO_LOANS)

/** Clearing all data starts again as a new user. */
export function forgetGuide() {
  try {
    localStorage.removeItem(HIDDEN)
    localStorage.removeItem(NO_LOANS)
  } catch {
    // Nothing was stored.
  }
}
