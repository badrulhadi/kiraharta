import type { Suggestion } from '../data/suggestions'
import { parseDate } from '../domain/dates'
import { monthYear } from '../format'
import type { Info } from '../InfoPopup'

/** Pop-up content that explains a suggested value and says how recent it is. */
export function suggestionInfo({ title, text, checked }: Suggestion): Info | undefined {
  const date = checked ? parseDate(checked) : null
  return title && text ? { title, text, note: date ? `Last checked ${monthYear(date)}.` : undefined } : undefined
}
