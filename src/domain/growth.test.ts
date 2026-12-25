import { expect, it } from 'vitest'
import { assets, loans, profile } from '../data/sample'
import { projectRetirement } from './finance'
import { projectScenario, savedPlan } from './whatIf'
import { axisTicks, projectChange, projectGrowth } from './growth'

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

const plan = { retirementAge: profile.retirementAge, extraMonthly: 0, raise: 0 }
const fund = { ...assets[0]!, investment: true, balance: 1000, monthlyContribution: 100, annualReturn: 0.1 }
const ending = (change: object, list = assets) => projectChange({ ...plan, ...change }, profile, list, on).points.at(-1)!

it('matches the plan when nothing is changed', () => {
  expect(projectChange(plan, profile, assets, on)).toEqual(projectGrowth(profile, assets, on))
})

it('raises contributions every year, after the first', () => {
  for (const [annualReturn, raise] of [[0.1, 0.05], [0.05, 0.05], [0, 0.05], [0.02, 0.1]] as const) {
    const { points } = projectChange({ ...plan, raise }, profile, [{ ...fund, annualReturn }], on)
    let saved = 1000
    let total = 1000
    let yearly = 1200
    for (const point of points) {
      expect(point.saved).toBeCloseTo(saved, 4)
      expect(point.total).toBeCloseTo(total, 4)
      saved += yearly
      total = total * (1 + annualReturn) + yearly
      yearly *= 1 + raise
    }
  }
})

it('adds extra savings at the average return, as the what-if screen does', () => {
  const change = { extraMonthly: 300, retirementAge: 60 }
  const scenario = { ...savedPlan(profile, assets, loans, on), ...change }
  expect(ending(change).total).toBeCloseTo(total(projectScenario(scenario, profile, assets, loans, on).investments), 6)
  expect(ending({ extraMonthly: 100, raise: 0.03 }, [fund]).total).toBeCloseTo(ending({ raise: 0.03 }, [{ ...fund, monthlyContribution: 200 }]).total, 4)
})

it('leaves hidden investments out of the graph but still lists them', () => {
  const other = { ...fund, id: 'other', balance: 5000, annualReturn: 0.02 }
  const hidden = new Set(['other'])
  const only = projectGrowth(profile, [fund], on)
  const both = projectGrowth(profile, [fund, other], on, hidden)
  expect(both.points).toEqual(only.points)
  expect(both.investments).toHaveLength(2)
  expect(projectGrowth(profile, [fund], on, new Set([fund.id])).points.every((p) => p.total === 0 && p.saved === 0)).toBe(true)
  // Extra savings keep the average return of every investment, hidden or not.
  const extra = (hide?: Set<string>) => projectChange({ ...plan, extraMonthly: 100 }, profile, [fund, other], on, hide).investments.at(-1)
  expect(extra(hidden)).toEqual(extra())
})

it('ends at the retirement age being tried', () => {
  expect([50, 60].map((retirementAge) => ending({ retirementAge }).age)).toEqual([50, 60])
})

it('uses round axis values that cover the highest point', () => {
  expect(axisTicks(1_313_081)).toEqual([0, 500_000, 1_000_000, 1_500_000])
  expect(axisTicks(1000)).toEqual([0, 250, 500, 750, 1000])
  expect(axisTicks(0)).toEqual([0, 1])
})
