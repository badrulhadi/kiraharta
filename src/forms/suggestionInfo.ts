import type { Suggestion } from '../data/suggestions'
import { parseDate } from '../domain/dates'
import { monthYear } from '../format'
import type { Info } from '../InfoPopup'
import { inLanguage, t } from '../language'

/** Pop-up content that explains a suggested value and says how recent it is. */
export function suggestionInfo({ title, text, checked }: Suggestion): Info | undefined {
  const date = checked ? parseDate(checked) : null
  if (!title || !text) return undefined
  return {
    title: inLanguage(title),
    text: inLanguage(text),
    note: date ? t(`Last checked ${monthYear(date)}.`, `Terakhir disemak ${monthYear(date)}.`) : undefined,
  }
}
