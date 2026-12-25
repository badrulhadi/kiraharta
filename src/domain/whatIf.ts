import { ageOn, expensesWithoutLoans, futureValue, projectRetirement, type Retirement } from './finance'
import type { Asset, Loan, Profile } from './types'

export interface Scenario {
  retirementAge: number
  /** Saved each month on top of current contributions. */
  extraMonthly: number
  extraReturn: number
  /** Expenses in retirement, in today's ringgit and without loan instalments. */
  monthlyExpenses: number
}

/** Extra savings are treated as one more investment, with this ID. */
export const EXTRA_ID = 'extra-savings'
const LATEST_AGE = 75
const DEFAULT_RETURN = 0.04

/** What current investments earn on average, weighted by balance. Extra savings are assumed to earn the same. */
export function averageReturn(assets: Asset[]): number {
  const investments = assets.filter((a) => a.investment)
  const total = investments.reduce((sum, a) => sum + a.balance, 0)
  const average = total > 0 ? investments.reduce((sum, a) => sum + a.balance * a.annualReturn, 0) / total : DEFAULT_RETURN
  return Math.round(average * 1000) / 1000
}

/** One more investment that starts empty. */
export const extraSavings = (profile: Profile, monthly: number, annualReturn: number): Asset => ({
  id: EXTRA_ID, profileId: profile.id, name: 'Extra savings', balance: 0, liquid: false,
  investment: true, annualReturn, monthlyContribution: monthly,
})

/** Suggested amounts are rounded to this many ringgit. */
export const STEP = 10

/** The saved plan. */
export function savedPlan(profile: Profile, assets: Asset[], loans: Loan[], on: Date): Scenario {
  return {
    retirementAge: Math.max(ageOn(profile, on), profile.retirementAge),
    extraMonthly: 0,
    extraReturn: averageReturn(assets),
    monthlyExpenses: expensesWithoutLoans(profile, loans, on),
  }
}

export const latestAge = (plan: Pick<Scenario, 'retirementAge'>) => Math.max(LATEST_AGE, plan.retirementAge)

export function projectScenario(scenario: Scenario, profile: Profile, assets: Asset[], loans: Loan[], on: Date): Retirement {
  const { retirementAge, monthlyExpenses, extraMonthly, extraReturn } = scenario
  return projectRetirement({ ...profile, retirementAge }, extraMonthly > 0 ? [...assets, extraSavings(profile, extraMonthly, extraReturn)] : assets, loans, on, monthlyExpenses)
}

interface Solutions {
  /** Youngest age at which passive income covers expenses. */
  age: number | null
  /** Extra monthly savings that close the gap. Zero when there is no gap. */
  extraMonthly: number | null
  /** Highest expenses, in today's ringgit and without loan instalments, that passive income covers. */
  monthlyExpenses: number | null
}

/** Each answer changes one thing and leaves the rest of the plan alone. Null means it can't be done that way. */
export function solve(plan: Scenario, profile: Profile, assets: Asset[], loans: Loan[], on: Date): Solutions {
  const outlook = (change: Partial<Scenario>) => projectScenario({ ...plan, ...change }, profile, assets, loans, on)
  const current = outlook({})

  let age: number | null = null
  for (let tried = ageOn(profile, on); tried <= latestAge(plan) && age === null; tried++) {
    if (outlook({ retirementAge: tried }).gap <= 0) age = tried
  }

  let extraMonthly: number | null = 0
  if (current.gap > 0) {
    const needed = (current.expenses * 12) / profile.passiveIncomeRate - current.netWorth
    const perRinggit = futureValue(0, 12, plan.extraReturn, current.years)
    const exact = needed / perRinggit
    extraMonthly = Number.isFinite(exact) ? Math.ceil(exact / STEP) * STEP : null
  }

  const affordable = current.passiveIncome / (1 + profile.inflationRate) ** current.years
  return { age, extraMonthly, monthlyExpenses: Math.floor(affordable / STEP) * STEP || null }
}
