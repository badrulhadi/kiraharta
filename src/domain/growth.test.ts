import { expect, it } from 'vitest'
import { assets, loans, profile } from '../data/sample'
import { projectRetirement } from './finance'
import { axisTicks, projectGrowth } from './growth'

const on = new Date(2026, 11, 22)
const total = (values: { value: number }[]) => values.reduce((sum, v) => sum + v.value, 0)

it('starts today and ends on the retirement projection', () => {
  const { points, investments } = projectGrowth(profile, assets, on)
  const retirement = projectRetirement(profile, assets, loans, on)
  const now = assets.filter((a) => a.investment).reduce((sum, a) => sum + a.balance, 0)
  expect(points[0]).toMatchObject({ year: 2026, saved: now, total: now })
  expect(points.at(-1)).toMatchObject({ year: retirement.year, age: retirement.age })
  expect(points.at(-1)!.total).toBeCloseTo(total(retirement.investments), 6)
  expect(investments.map((i) => i.later)).toEqual(retirement.investments.map((i) => i.value))
})

it('separates contributions from returns', () => {
  const fund = { ...assets[0]!, investment: true, balance: 1000, monthlyContribution: 100, annualReturn: 0.1 }
  const { points } = projectGrowth(profile, [fund], on)
  expect(points[1]!.saved).toBe(2200)
  expect(points[1]!.total).toBeCloseTo(2300, 6)
})

it('looks ten years ahead without contributions once retired', () => {
  const fund = { ...assets[0]!, investment: true, balance: 1000, monthlyContribution: 100, annualReturn: 0 }
  const { retired, points } = projectGrowth({ ...profile, birthYear: 1960 }, [fund], on)
  expect(retired).toBe(true)
  expect(points).toHaveLength(11)
  expect(points.at(-1)!.total).toBe(1000)
})

it('uses round axis values that cover the highest point', () => {
  expect(axisTicks(1_313_081)).toEqual([0, 500_000, 1_000_000, 1_500_000])
  expect(axisTicks(1000)).toEqual([0, 250, 500, 750, 1000])
  expect(axisTicks(0)).toEqual([0, 1])
})
