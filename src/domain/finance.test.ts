import { describe, expect, it } from 'vitest'
import { assets, loans, profile } from '../data/sample'
import { expensesWithoutLoans, futureValue, includeInstalments, loanBalance, monthlyInstalment, monthsBetween, projectRetirement, summarise } from './finance'
import { GROUPS, healthMetrics } from './health'
import type { Loan } from './types'

const on = new Date(2026, 11, 22)
const summary = summarise(profile, assets, loans, on)
const metric = (id: string, s = summary, p = profile) => healthMetrics(p, s).find((m) => m.id === id)!

describe('matches the spreadsheet', () => {
  it('balance sheet', () => {
    expect(summary.assets).toBe(81000)
    expect(summary.liabilities).toBeCloseTo(29390.28571, 4)
    expect(summary.netWorth).toBeCloseTo(51609.71429, 4)
    expect(summary.instalments).toBeCloseTo(1000.507937, 5)
  })
  it('retirement', () => {
    const r = projectRetirement(profile, assets, loans, on)
    expect(r.netWorth).toBeCloseTo(561113.4464, 3)
    expect(r.passiveIncome).toBeCloseTo(2104.175424, 5)
  })
  it('ratios', () => {
    expect(metric('liquidity').value).toBeCloseTo(0.5, 9)
    expect(metric('cash-share').value).toBeCloseTo(0.01937619717, 9)
    expect(metric('dsr').value).toBeCloseTo(0.4569572672, 9)
    expect(metric('debt').value).toBeCloseTo(0.3628430335, 9)
    expect(metric('income').value).toBeCloseTo(1.72032381, 7)
    expect(metric('freedom').value).toBeCloseTo(0.095625, 9)
  })
})

describe('monthly expenses', () => {
  it('leaves loan instalments out of retirement, unlike the spreadsheet', () => {
    expect(projectRetirement(profile, assets, loans, on).expenses).toBeCloseTo((2000 - 1000.507937) * 1.025 ** 25, 4)
    expect(projectRetirement(profile, assets, [], on).expenses).toBeCloseTo(3707.888197, 5)
  })
  it('never scores expenses below the instalments', () => {
    expect(metric('liquidity', summary, { ...profile, monthlyExpenses: 500 }).value).toBeCloseTo(1000 / 1000.507937, 6)
    expect(expensesWithoutLoans({ ...profile, monthlyExpenses: 500 }, loans, on)).toBe(0)
  })
  it('converts profiles that left instalments out', () => {
    const converted = includeInstalments(profile, loans, on)
    expect(converted).toEqual({ ...profile, monthlyExpenses: 3000.51 })
    expect(expensesWithoutLoans(converted, loans, on)).toBeCloseTo(2000, 1)
  })
})

describe('loans', () => {
  const home: Loan = { id: 'h', profileId: 'p', name: 'Home', method: 'reducing', principal: 300000, annualRate: 0.04, years: 30, startDate: new Date(2020, 0, 1) }
  it('amortises a reducing-balance loan', () => {
    expect(monthlyInstalment(home)).toBeCloseTo(1432.25, 2)
    expect(loanBalance(home, home.startDate)).toBeCloseTo(300000, 6)
    expect(loanBalance(home, new Date(2049, 11, 1))).toBeCloseTo(1432.25 / (1 + 0.04 / 12), 1)
    expect(loanBalance(home, new Date(2050, 0, 1))).toBe(0)
  })
  it('handles zero interest and loans that have not started', () => {
    expect(loanBalance({ ...home, annualRate: 0 }, new Date(2035, 0, 1))).toBeCloseTo(150000, 6)
    expect(loanBalance(home, new Date(2019, 0, 1))).toBeCloseTo(300000, 6)
  })
  it('drops a finished loan from instalments', () => {
    expect(summarise(profile, assets, loans, new Date(2028, 2, 1)).instalments).toBeCloseTo(171.2222, 3)
  })
  it('counts only whole months', () => {
    expect(monthsBetween(new Date(2026, 0, 15), new Date(2026, 1, 14))).toBe(0)
    expect(monthsBetween(new Date(2026, 0, 15), new Date(2026, 1, 15))).toBe(1)
  })
})

describe('edge cases', () => {
  it('gives no score instead of a misleading one', () => {
    expect(metric('cash-share', { ...summary, netWorth: -5000 }).level).toBeNull()
    expect(metric('dsr', summary, { ...profile, netSalary: 0 }).value).toBeNull()
    expect(metric('debt', { ...summary, assets: 0 }).value).toBeNull()
  })
  it('scores negative net worth as weak for age', () => {
    expect(metric('income', { ...summary, netWorth: -5000 }).level).toBe('Weak')
  })
  it('flags idle cash above 65%', () => {
    const at = (liquidAssets: number) => metric('cash-share', { ...summary, netWorth: 100, liquidAssets }).level
    expect([9, 10, 15, 65, 66].map(at)).toEqual(['Weak', 'Fair', 'Strong', 'Strong', 'Fair'])
  })
  it('grows with no return', () => expect(futureValue(100, 12, 0, 2)).toBe(124))
  it('does not project backwards after retirement age', () => {
    const r = projectRetirement({ ...profile, birthYear: 1960 }, assets, loans, on)
    expect(r.expenses).toBeCloseTo(999.492063, 5)
    expect(r.netWorth).toBeCloseTo(51000 - 29390.28571, 4)
  })
})

describe('score explanations', () => {
  it('shows the formula with real amounts', () => {
    expect(metric('liquidity').working).toBe('RM 1,000 ÷ RM 2,000')
    expect(metric('freedom').working).toBe('RM 51,000 × 4.5% ÷ RM 24,000')
    expect(metric('dsr', summary, { ...profile, netSalary: 0 }).working).toBeNull()
  })
  it('lists the ranges used for scoring', () => {
    const ranges = (id: string, s = summary) => metric(id, s).grades.map((g) => `${g.level}: ${g.range}`)
    expect(ranges('liquidity')).toEqual(['Excellent: 12 months or more', 'Strong: 6 months to under 12 months', 'Fair: 3 months to under 6 months', 'Weak: Under 3 months'])
    expect(ranges('cash-share')).toEqual(['Strong: 15% to 65%', 'Fair: 10% to under 15%, or over 65%', 'Weak: Under 10%'])
    expect(ranges('dsr')).toEqual(['Excellent: Under 10%', 'Strong: 10% to under 35%', 'Fair: 35% to 45%', 'Weak: Over 45%'])
    expect(ranges('debt')).toEqual(['Excellent: Under 15%', 'Strong: 15% to under 40%', 'Fair: 40% to 70%', 'Weak: Over 70%'])
    expect(ranges('income', { ...summary, age: 45 })[0]).toBe('Excellent: 12x or more')
    expect(metric('income', { ...summary, age: 45 }).gradesFor).toBe('ages 41 to 50')
  })
  it('never shows a number from a different grade', () => {
    const runway = (months: number) => metric('liquidity', { ...summary, liquidAssets: months * 2000, instalments: 0 })
    expect([5.96, 6, 6.04, 11.97, 4].map((m) => runway(m).shown)).toEqual([5.9, 6, 6, 11.9, 4])
    const debt = (percent: number) => metric('debt', { ...summary, assets: 100, liabilities: percent })
    expect([39.6, 40, 70, 70.2, 14.8, 50.4].map((p) => debt(p).shown)).toEqual([0.39, 0.4, 0.7, 0.71, 0.14, 0.5])
    // What is shown, graded again, gives the same grade.
    for (let p = 0; p <= 100; p += 0.1) expect(debt(debt(p).shown! * 100).level, `${p}%`).toBe(debt(p).level)
  })
  it('scores the edges of falling scales as listed', () => {
    const debt = (liabilities: number) => metric('debt', { ...summary, assets: 100, liabilities }).level
    expect([14, 15, 39, 40, 70, 71].map(debt)).toEqual(['Excellent', 'Strong', 'Strong', 'Fair', 'Fair', 'Weak'])
  })
})

it('keeps health scores in group order', () => {
  expect(healthMetrics(profile, summary).map((m) => m.group)).toEqual(GROUPS.flatMap((g) => [g, g]))
})
