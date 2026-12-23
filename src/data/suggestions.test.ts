import { expect, it } from 'vitest'
import { parseDate } from '../domain/dates'
import { parseRate } from '../forms/parse'
import { type Suggestion, suggestions } from './suggestions'

const all: Suggestion[] = Object.values(suggestions)

it('has a usable value and review date for each suggestion', () => {
  for (const s of all) {
    expect(parseRate(s.value), s.label).not.toBeNull()
    expect(parseDate(s.review), s.label).not.toBeNull()
    if (s.checked) {
      expect(parseDate(s.checked)! < parseDate(s.review)!, s.label).toBe(true)
      expect(s.sources.length, s.label).toBeGreaterThan(0)
    }
  }
})

it('explains the value it suggests', () => {
  for (const s of all) {
    for (const words of [s.title?.en, s.title?.ms, s.text?.en, s.text?.ms]) if (words) expect(words, s.label).toMatch(new RegExp(`(?<![\\d.])${s.value.replace('.', '\\.')}(?![\\d.]*\\d)`))
  }
})
