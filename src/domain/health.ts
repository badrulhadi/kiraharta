import type { Summary } from './finance'
import type { Profile } from './types'

/** One scale for every metric, weakest first. */
export const LEVELS = ['Weak', 'Fair', 'Strong', 'Excellent'] as const
export type Level = (typeof LEVELS)[number]

export interface Metric {
  id: string
  name: string
  question: string
  /** Null when the ratio has no meaning, such as no income entered. */
  value: number | null
  unit: 'months' | 'percent' | 'times'
  level: Level | null
  advice: string
}

const divide = (a: number, b: number) => (b > 0 ? a / b : null)

/** Higher is better: each limit is the lowest value of the next level. */
function rising(value: number | null, [fair, strong, excellent]: readonly [number, number, number]): Level | null {
  if (value === null) return null
  return value >= excellent ? 'Excellent' : value >= strong ? 'Strong' : value >= fair ? 'Fair' : 'Weak'
}

const incomeLimits = (age: number): readonly [number, number, number] =>
  age <= 30 ? [0.5, 1.5, 2.5] : age <= 40 ? [2, 4.5, 6.5] : age <= 50 ? [5, 9, 12] : [7, 12, 15]

const rm = (n: number) => `RM ${Math.ceil(n).toLocaleString('en-MY')}`

export function healthMetrics(profile: Profile, s: Summary): Metric[] {
  // Instalments are part of expenses, so a lower figure means a loan was added later.
  const outgoings = Math.max(profile.monthlyExpenses, s.instalments)
  const runway = divide(s.liquidAssets, outgoings)
  const runwayGoal = runway === null ? 0 : runway < 3 ? 3 : runway < 6 ? 6 : 12

  const cashShare = divide(s.liquidAssets, s.netWorth)
  const dsr = divide(s.instalments, profile.netSalary)
  const debt = divide(s.liabilities, s.assets)
  const limits = incomeLimits(s.age ?? 0)
  const income = divide(s.netWorth, profile.grossSalary * 12)
  const nextIncome = limits.find((limit) => income !== null && income < limit)
  const freedom = divide(s.investable * profile.passiveIncomeRate, outgoings * 12)

  return [
    {
      id: 'liquidity', name: 'Emergency runway', unit: 'months', value: runway, level: rising(runway, [3, 6, 12]),
      question: 'How long could you pay your monthly expenses with no income?',
      advice:
        runway === null ? 'Add your monthly expenses to see this.'
        : runway >= 12 ? 'You have a year or more covered.'
        : `${rm(runwayGoal * outgoings - s.liquidAssets)} more in liquid savings gets you to ${runwayGoal} months.`,
    },
    {
      id: 'cash-share', name: 'Accessible wealth', unit: 'percent', value: cashShare,
      level: cashShare === null ? null : cashShare > 0.65 ? 'Fair' : rising(cashShare, [0.1, 0.15, Infinity]),
      question: 'How much of your net worth can you reach quickly?',
      advice:
        cashShare === null ? 'This needs a net worth above zero.'
        : cashShare > 0.65 ? 'Above 65% may mean cash is sitting idle.'
        : 'The healthy range is 15% to 65%.',
    },
    {
      id: 'dsr', name: 'Loan burden', unit: 'percent', value: dsr,
      level: dsr === null ? null : dsr > 0.45 ? 'Weak' : dsr >= 0.35 ? 'Fair' : dsr >= 0.1 ? 'Strong' : 'Excellent',
      question: 'How much of your take-home pay goes to loan instalments?',
      advice:
        dsr === null ? 'Add your net salary to see this.'
        : dsr >= 0.35 ? `Instalments below ${rm(profile.netSalary * 0.35)} a month would be healthy. You pay ${rm(s.instalments)}.`
        : 'Below 35% is healthy.',
    },
    {
      id: 'debt', name: 'Debt against assets', unit: 'percent', value: debt,
      level: debt === null ? null : debt > 0.7 ? 'Weak' : debt >= 0.4 ? 'Fair' : debt >= 0.15 ? 'Strong' : 'Excellent',
      question: 'How much of what you own is still owed to lenders?',
      advice: debt === null ? 'Add an asset to see this.' : 'Below 40% is healthy. Below 15% is excellent.',
    },
    {
      id: 'income', name: 'Wealth for your age', unit: 'times', value: income, level: rising(income, limits),
      question: 'How many years of gross salary have you built up?',
      advice:
        income === null ? 'Add your gross salary to see this.'
        : nextIncome === undefined ? 'You are in the top band for your age.'
        : `The next level for your age starts at ${nextIncome}x your yearly salary.`,
    },
    {
      id: 'freedom', name: 'Financial independence', unit: 'percent', value: freedom, level: rising(freedom, [0.05, 0.5, 1]),
      question: 'How much of your monthly expenses could your investments pay for today?',
      advice: freedom === null ? 'Add your monthly expenses to see this.' : 'At 100%, your investments could cover your monthly expenses.',
    },
  ]
}
