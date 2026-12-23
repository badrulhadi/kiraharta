import { useSyncExternalStore } from 'react'

/** Chrome's offer to install, which isn't in TypeScript's browser types. */
interface InstallOffer extends Event {
  prompt: () => Promise<unknown>
}

let offer: InstallOffer | null = null
let installed = false
const listeners = new Set<() => void>()
const changed = () => listeners.forEach((listener) => listener())

/** Call before rendering, because the browser makes its offer only once. */
export function watchInstall() {
  addEventListener('beforeinstallprompt', (event) => {
    // Keeps the browser's own banner away, so the offer waits for our button.
    event.preventDefault()
    offer = event as InstallOffer
    changed()
  })
  addEventListener('appinstalled', () => {
    offer = null
    installed = true
    changed()
  })
}

export async function install() {
  const current = offer
  // An offer can be used only once.
  offer = null
  try {
    await current?.prompt()
  } finally {
    changed()
  }
}

const isApp = () => installed || matchMedia('(display-mode: standalone)').matches || ('standalone' in navigator && navigator.standalone === true)
// iPads describe themselves as Macs, but Macs have no touch screen.
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

/** How this browser can install the app, or null when it is installed already or can't be. */
export type InstallWay = 'button' | 'iphone' | 'android' | null

function way(): InstallWay {
  if (isApp()) return null
  if (offer) return 'button'
  if (isApple()) return 'iphone'
  return /Android/.test(navigator.userAgent) ? 'android' : null
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export const useInstallWay = () => useSyncExternalStore(subscribe, way)
