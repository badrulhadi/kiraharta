import { useEffect, useState } from 'react'

/**
 * The current screen, tied to the browser's history so Back works like it does in an app:
 * from any other screen it returns to the first one, and from there it leaves.
 */
export function useScreen<S extends string>(screens: readonly S[], home: S) {
  const read = (state: unknown) => screens.find((screen) => screen === (state as { screen?: unknown } | null)?.screen) ?? home
  const [screen, setScreen] = useState<S>(() => read(history.state))

  const show = (next: S) => {
    setScreen(next)
    // Waits for the new screen to render.
    requestAnimationFrame(() => scrollTo(0, 0))
  }

  useEffect(() => {
    // The browser would otherwise restore the scroll position of a different screen.
    history.scrollRestoration = 'manual'
    const back = (event: PopStateEvent) => show(read(event.state))
    addEventListener('popstate', back)
    return () => removeEventListener('popstate', back)
  }, [])

  const go = (next: S) => {
    // At most one entry is added, so Back never steps through every screen visited.
    if (next !== screen) {
      if (next === home) history.back()
      else if (screen === home) history.pushState({ screen: next }, '')
      else history.replaceState({ screen: next }, '')
    }
    show(next)
  }
  return [screen, go] as const
}
