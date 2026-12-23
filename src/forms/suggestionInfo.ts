import type { Suggestion } from '../data/suggestions'
import { monthYear } from '../format'
import type { Info } from '../InfoPopup'
import { parseDate } from './parse'

/** Pop-up content that explains a suggested value and says how recent it is. */
export function suggestionInfo({ title, text, checked }: Suggestion): Info | undefined {
  const date = checked ? parseDate(checked) : null
  return title && text ? { title, text, note: date ? `Last checked ${monthYear(date)}.` : undefined } : undefined
}
