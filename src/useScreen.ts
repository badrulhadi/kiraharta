import { useEffect, useRef, useState } from 'react'
import { isFormEntry } from './formHistory'

/**
 * The current screen, tied to the browser's history so Back works like it does in an app:
 * from any other screen it returns to the first one, and from there it leaves.
 */
export function useScreen<S extends string>(screens: readonly S[], home: S) {
  const read = (state: unknown) => screens.find((screen) => screen === (state as { screen?: unknown } | null)?.screen) ?? home
  const [screen, setScreen] = useState<S>(() => read(history.state))

  const current = useRef(screen)

  const show = (next: S, section?: string) => {
    current.current = next
    setScreen(next)
    // Waits for the new screen to render.
    requestAnimationFrame(() => {
      scrollTo(0, 0)
      if (section) document.getElementById(section)?.scrollIntoView()
    })
  }

  useEffect(() => {
    // The browser would otherwise restore the scroll position of a different screen.
    history.scrollRestoration = 'manual'
    // A form was open when the page was reloaded, so drop the entry it left.
    if (isFormEntry(history.state)) {
      history.replaceState({ ...history.state, form: false }, '')
      history.back()
    }
    const back = (event: PopStateEvent) => {
      // Reached with Forward. The form is gone, so return to its screen.
      if (isFormEntry(event.state)) return history.back()
      const next = read(event.state)
      // Closing a form also arrives here, and mustn't scroll the screen.
      if (next !== current.current) show(next)
    }
    addEventListener('popstate', back)
    return () => removeEventListener('popstate', back)
  }, [])

  /** `section` is the id of a heading to scroll to instead of the top. */
  const go = (next: S, section?: string) => {
    // At most one entry is added, so Back never steps through every screen visited.
    if (next !== screen) {
      if (next === home) history.back()
      else if (screen === home) history.pushState({ screen: next }, '')
      else history.replaceState({ screen: next }, '')
    }
    show(next, section)
  }
  return [screen, go] as const
}
