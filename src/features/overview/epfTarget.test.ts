import { expect, it } from 'vitest'
import { epfBasicSavings } from '../../data/suggestions'
import { assets, profile } from '../../data/sample'
import { assetSchema, emptyForm, toForm } from '../assets/assetForm'
import { barShares, epfRetirement, epfTarget } from './epfTarget'

const on = new Date(2026, 11, 25)
const at = (age: number) => epfTarget({ ...profile, birthYear: 2026 - age }, on)?.amount ?? null

it('has a rising target for every age from 18 to 60', () => {
  const { amounts } = epfBasicSavings
  expect(amounts).toHaveLength(43)
  expect(amounts).toEqual(amounts.toSorted((a, b) => a - b))
})

it('finds the target for an age, only while Akaun Persaraan exists', () => {
  expect([18, 25, 30, 35, 40, 45, 50, 54].map(at)).toEqual([900, 11000, 26300, 47000, 74000, 108000, 150000, 192000])
  expect([17, 55, 60, 80].map(at)).toEqual([null, null, null, null])
})

it('adds up Akaun Persaraan, telling empty from zero', () => {
  const [epf] = assets
  expect(epfRetirement(assets)).toBeNull()
  expect(epfRetirement([{ ...epf!, epfRetirement: 0 }])).toBe(0)
  expect(epfRetirement([{ ...epf!, epfRetirement: 100 }, epf!, { ...epf!, epfRetirement: 50 }])).toBe(150)
})

it('keeps savings and the target on the bar', () => {
  expect(barShares(0, 74_000)).toEqual({ saved: 0, target: 0.5 })
  expect(barShares(74_000, 74_000)).toEqual({ saved: 0.5, target: 0.5 })
  const far = barShares(1_000_000, 900)
  expect(far.saved).toBeLessThan(1)
  expect(far.target).toBeGreaterThan(0)
})

const form = { ...emptyForm, name: 'EPF', balance: '50,000' }

it('keeps the Akaun Persaraan balance only for EPF, and only when filled in', () => {
  const saved = assetSchema.parse({ ...form, epfRetirement: '37,500' })
  expect(saved.epfRetirement).toBe(37500)
  expect(toForm({ id: 'a', profileId: 'me', ...saved }).epfRetirement).toBe('37,500')
  expect(assetSchema.parse({ ...form, epfRetirement: ' ' })).not.toHaveProperty('epfRetirement')
  expect(assetSchema.parse({ ...form, name: 'ASB', epfRetirement: 'junk' })).not.toHaveProperty('epfRetirement')
})

it('refuses more than the total balance', () => {
  const problems = (values: object) => assetSchema.safeParse({ ...form, ...values }).error?.issues.map((i) => i.path[0])
  expect(problems({ epfRetirement: '50,001' })).toEqual(['epfRetirement'])
  expect(problems({ epfRetirement: 'abc' })).toEqual(['epfRetirement'])
  expect(problems({ epfRetirement: '100', balance: '' })).toEqual(['balance'])
})
