import { useState } from 'react'
import { readLocal, saveLocal } from './data/local'
import { type Language, language, setLanguage } from './language'

function apply(next: Language) {
  setLanguage(next)
  // Tells screen readers and browser translators which language this is.
  document.documentElement.lang = next
}

/** Uses the saved choice, or the browser's language. Call before rendering. */
export function startLanguage() {
  const saved = readLocal('language')
  apply(saved === 'en' || saved === 'ms' ? saved : navigator.language.startsWith('ms') ? 'ms' : 'en')
}

/** Use once, at the top of the app, so a change draws everything again. */
export function useLanguage() {
  const [shown, setShown] = useState(language)
  const change = (next: Language) => {
    apply(next)
    saveLocal('language', next)
    setShown(next)
  }
  return [shown, change] as const
}
