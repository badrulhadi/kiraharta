import { afterEach, beforeEach, expect, it } from 'vitest'
import { profile, assets, loans } from './data/sample'
import { summarise } from './domain/finance'
import { healthMetrics, LEVELS, levelName } from './domain/health'
import { assetPresets, assetSchema, isCarOrProperty, isEpf, returnInfo } from './features/assets/assetForm'
import { loanPresets, loanSchema } from './features/loans/loanForm'
import { compactMoney, fullDate, list, money } from './format'
import { setLanguage } from './language'

const on = new Date(2026, 7, 3)
const metrics = () => healthMetrics(profile, summarise(profile, assets, loans, on))

beforeEach(() => setLanguage('ms'))
afterEach(() => setLanguage('en'))

it('formats dates and lists in Malay, and amounts the same way', () => {
  expect([fullDate(on), list(['a', 'b', 'c']), money(1234567), compactMoney(1.5e6)]).toEqual(['3 Ogo 2026', 'a, b dan c', 'RM 1,234,567', 'RM 1.5J'])
})

it('gives the same scores in both languages, with every text translated', () => {
  const malay = metrics()
  const malayLevels = LEVELS.map(levelName)
  setLanguage('en')
  metrics().forEach((en, i) => {
    const ms = malay[i]!
    expect([ms.id, ms.value, ms.level, ms.working]).toEqual([en.id, en.value, en.level, en.working])
    for (const key of ['name', 'term', 'question', 'advice', 'formula'] as const) expect(ms[key], `${en.id} ${key}`).not.toBe(en[key])
  })
  expect(malayLevels).toEqual(['Lemah', 'Sederhana', 'Kukuh', 'Cemerlang'])
})

it('treats Malay presets and names like the English ones', () => {
  const malay = assetPresets()
  const malayLoans = loanPresets()
  setLanguage('en')
  // Everything a preset leads to except its name.
  const outcome = (preset: ReturnType<typeof assetPresets>[number]) => {
    const { name, ...rest } = assetSchema.parse({ ...preset, balance: '1' })
    return { ...rest, epf: isEpf(name), locked: isCarOrProperty(name), info: returnInfo(name) }
  }
  expect(malay.map(outcome)).toEqual(assetPresets().map(outcome))
  expect(malayLoans.map((p) => ({ ...p, name: '' }))).toEqual(loanPresets().map((p) => ({ ...p, name: '' })))
  expect(['Rumah teres', 'Kondo', 'Tanah', 'Pangsapuri'].every(isCarOrProperty)).toBe(true)
  expect(['Amanah hartanah', 'Dana hartanah', 'Simpanan rumah', 'Tabung kereta'].some(isCarOrProperty)).toBe(false)
})

it('explains form problems in Malay', () => {
  const result = loanSchema.safeParse({ name: '', method: 'flat', principal: '', annualRate: '', years: '', startDate: '' })
  expect(result.error?.issues.map((issue) => issue.message.split(' ')[0])).toEqual(Array(5).fill('Masukkan'))
})
