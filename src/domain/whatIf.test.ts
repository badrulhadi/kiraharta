import { describe, expect, it } from 'vitest'
import { assets, loans, profile as sample } from '../data/sample'
import { includeInstalments, projectRetirement } from './finance'
import { projectScenario, savedPlan, type Scenario, solve, STEP } from './whatIf'

const on = new Date(2026, 11, 22)
/** Spends enough to have a retirement gap. */
const profile = includeInstalments(sample, loans, on)
const plan = savedPlan(profile, assets, loans, on)
const gap = (change: Partial<Scenario>) => projectScenario({ ...plan, ...change }, profile, assets, loans, on).gap

it('matches the dashboard until something changes', () => {
  expect(projectScenario(plan, profile, assets, loans, on)).toEqual(projectRetirement(profile, assets, loans, on))
  expect(plan.extraReturn).toBe(0.055)
})

it('adds extra savings to the projection', () => {
  const r = projectScenario({ ...plan, extraMonthly: 100, extraReturn: 0 }, profile, assets, loans, on)
  expect(r.netWorth).toBeCloseTo(561113.4464 + 100 * 12 * 25, 3)
  expect(r.investments.at(-1)).toMatchObject({ name: 'Extra savings', value: 30000 })
})

describe('closing the gap', () => {
  const answer = solve(plan, profile, assets, loans, on)
  it('finds the youngest age that works', () => {
    expect(answer.age).toBeGreaterThan(55)
    expect(gap({ retirementAge: answer.age! })).toBeLessThanOrEqual(0)
    expect(gap({ retirementAge: answer.age! - 1 })).toBeGreaterThan(0)
  })
  it('finds the smallest extra saving that works', () => {
    expect(gap({ extraMonthly: answer.extraMonthly! })).toBeLessThanOrEqual(0)
    expect(gap({ extraMonthly: answer.extraMonthly! - STEP })).toBeGreaterThan(0)
  })
  it('finds the highest expenses that work', () => {
    expect(gap({ monthlyExpenses: answer.monthlyExpenses! })).toBeLessThanOrEqual(0)
    expect(gap({ monthlyExpenses: answer.monthlyExpenses! + STEP })).toBeGreaterThan(0)
  })
})

describe('edge cases', () => {
  it('has no answers without passive income', () => {
    expect(solve(plan, { ...profile, passiveIncomeRate: 0 }, assets, loans, on)).toEqual({ age: null, extraMonthly: null, monthlyExpenses: null })
  })
  it('cannot save more once retired', () => {
    const retired = { ...profile, birthYear: 1960 }
    const now = savedPlan(retired, assets, loans, on)
    expect(now.retirementAge).toBe(66)
    expect(solve(now, retired, assets, loans, on).extraMonthly).toBeNull()
  })
  it('needs no extra saving when there is no gap', () => {
    const easy = { ...plan, monthlyExpenses: 500 }
    expect(solve(easy, profile, assets, loans, on).extraMonthly).toBe(0)
  })
  it('uses a cautious return when there are no investments', () => {
    expect(savedPlan(profile, [], loans, on).extraReturn).toBe(0.04)
  })
})
