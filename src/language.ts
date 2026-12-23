/**
 * The app's language. Every text is written in both, side by side, so neither can be forgotten.
 * Call these while rendering or handling an event, not when a file loads, or the text won't follow a change.
 */
export type Language = 'en' | 'ms'
export type Words = Record<Language, string>

let current: Language = 'en'

export const language = () => current
export const setLanguage = (next: Language) => void (current = next)

/** Picks the text for the current language: English, then Malay. */
export const t = (en: string, ms: string) => (current === 'ms' ? ms : en)
export const inLanguage = (words: Words) => words[current]
