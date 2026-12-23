import { money, rate } from '../format'
import type { Summary } from './finance'
import type { Profile } from './types'

/** One scale for every metric, weakest first. */
export const LEVELS = ['Weak', 'Fair', 'Strong', 'Excellent'] as const
export type Level = (typeof LEVELS)[number]

/** What each pair of metrics is about, in display order. */
export const GROUPS = ['Survival', 'Flexibility', 'Wealth'] as const

export interface Metric {
  id: string
  group: (typeof GROUPS)[number]
  name: string
  /** The standard name, for looking it up. */
  term: string
  question: string
  /** Null when the ratio has no meaning, such as no income entered. */
  value: number | null
  unit: 'months' | 'percent' | 'times'
  level: Level | null
  advice: string
  /** How the value is worked out, in words. */
  formula: string
  /** The same formula with the user's amounts, or null without a value. */
  working: string | null
  /** The range for each level, strongest first. */
  grades: { level: Level; range: string }[]
  /** Who the grades apply to, when that varies. */
  gradesFor?: string
}

type Limits = readonly [number, number, number]
type Unit = Metric['unit']

const divide = (a: number, b: number) => (b > 0 ? a / b : null)

/** Higher is better: each limit is the lowest value of the next level. */
function rising(value: number | null, [fair, strong, excellent]: Limits): Level | null {
  if (value === null) return null
  return value >= excellent ? 'Excellent' : value >= strong ? 'Strong' : value >= fair ? 'Fair' : 'Weak'
}

/** Lower is better: above the first limit is Weak, and the others are the lowest Fair and Strong values. */
function falling(value: number | null, [weak, fair, strong]: Limits): Level | null {
  if (value === null) return null
  return value > weak ? 'Weak' : value >= fair ? 'Fair' : value >= strong ? 'Strong' : 'Excellent'
}

const inUnit = (n: number, unit: Unit) =>
  unit === 'percent' ? `${Math.round(n * 100)}%` : unit === 'months' ? `${n} months` : `${n}x`

const risingGrades = ([fair, strong, excellent]: Limits, unit: Unit): Metric['grades'] => [
  { level: 'Excellent', range: `${inUnit(excellent, unit)} or more` },
  { level: 'Strong', range: `${inUnit(strong, unit)} to under ${inUnit(excellent, unit)}` },
  { level: 'Fair', range: `${inUnit(fair, unit)} to under ${inUnit(strong, unit)}` },
  { level: 'Weak', range: `Under ${inUnit(fair, unit)}` },
]

const fallingGrades = ([weak, fair, strong]: Limits, unit: Unit): Metric['grades'] => [
  { level: 'Excellent', range: `Under ${inUnit(strong, unit)}` },
  { level: 'Strong', range: `${inUnit(strong, unit)} to under ${inUnit(fair, unit)}` },
  { level: 'Fair', range: `${inUnit(fair, unit)} to ${inUnit(weak, unit)}` },
  { level: 'Weak', range: `Over ${inUnit(weak, unit)}` },
]

const RUNWAY: Limits = [3, 6, 12]
const CASH = { fair: 0.1, strong: 0.15, idle: 0.65 }
const LOAN_BURDEN: Limits = [0.45, 0.35, 0.1]
const DEBT: Limits = [0.7, 0.4, 0.15]
const FREEDOM: Limits = [0.05, 0.5, 1]

const incomeLimits = (age: number): Limits =>
  age <= 30 ? [0.5, 1.5, 2.5] : age <= 40 ? [2, 4.5, 6.5] : age <= 50 ? [5, 9, 12] : [7, 12, 15]

const ageGroup = (age: number) =>
  age <= 30 ? 'age 30 and under' : age <= 40 ? 'ages 31 to 40' : age <= 50 ? 'ages 41 to 50' : 'age 51 and over'

export function healthMetrics(profile: Profile, s: Summary): Metric[] {
  // Instalments are part of expenses, so a lower figure means a loan was added later.
  const outgoings = Math.max(profile.monthlyExpenses, s.instalments)
  const runway = divide(s.liquidAssets, outgoings)
  const runwayGoal = RUNWAY.find((months) => (runway ?? 0) < months)

  const cashShare = divide(s.liquidAssets, s.netWorth)
  const dsr = divide(s.instalments, profile.netSalary)
  const healthyBurden = LOAN_BURDEN[1]
  const debt = divide(s.liabilities, s.assets)
  const limits = incomeLimits(s.age ?? 0)
  const income = divide(s.netWorth, profile.grossSalary * 12)
  const nextIncome = limits.find((limit) => income !== null && income < limit)
  const freedom = divide(s.investable * profile.passiveIncomeRate, outgoings * 12)

  return [
    {
      id: 'liquidity', group: 'Survival', name: 'Emergency runway', term: 'Liquidity Ratio', unit: 'months', value: runway, level: rising(runway, RUNWAY),
      formula: 'Liquid assets ÷ monthly expenses',
      working: runway === null ? null : `${money(s.liquidAssets)} ÷ ${money(outgoings)}`,
      grades: risingGrades(RUNWAY, 'months'),
      question: 'How long could you pay your monthly expenses with no income?',
      advice:
        runway === null ? 'Add your monthly expenses to see this.'
        : runwayGoal === undefined ? 'You have a year or more covered.'
        : `${money(Math.ceil(runwayGoal * outgoings - s.liquidAssets))} more in liquid savings gets you to ${runwayGoal} months.`,
    },
    {
      id: 'cash-share', group: 'Survival', name: 'Accessible wealth', term: 'Liquid Asset to Net Worth Ratio', unit: 'percent', value: cashShare,
      level: cashShare === null ? null : cashShare > CASH.idle ? 'Fair' : rising(cashShare, [CASH.fair, CASH.strong, Infinity]),
      formula: 'Liquid assets ÷ net worth',
      working: cashShare === null ? null : `${money(s.liquidAssets)} ÷ ${money(s.netWorth)}`,
      grades: [
        { level: 'Strong', range: `${inUnit(CASH.strong, 'percent')} to ${inUnit(CASH.idle, 'percent')}` },
        { level: 'Fair', range: `${inUnit(CASH.fair, 'percent')} to under ${inUnit(CASH.strong, 'percent')}, or over ${inUnit(CASH.idle, 'percent')}` },
        { level: 'Weak', range: `Under ${inUnit(CASH.fair, 'percent')}` },
      ],
      question: 'How much of your net worth can you reach quickly? This checks you aren’t asset rich but cash poor.',
      advice:
        cashShare === null ? 'This needs a net worth above zero.'
        : cashShare > CASH.idle ? `Above ${inUnit(CASH.idle, 'percent')} may mean cash is sitting idle.`
        : `The healthy range is ${inUnit(CASH.strong, 'percent')} to ${inUnit(CASH.idle, 'percent')}.`,
    },
    {
      id: 'dsr', group: 'Flexibility', name: 'Loan burden', term: 'Debt Service Ratio (DSR)', unit: 'percent', value: dsr,
      level: falling(dsr, LOAN_BURDEN),
      formula: 'Monthly loan instalments ÷ net salary',
      working: dsr === null ? null : `${money(s.instalments)} ÷ ${money(profile.netSalary)}`,
      grades: fallingGrades(LOAN_BURDEN, 'percent'),
      question: 'How much of your take-home pay goes to loan instalments?',
      advice:
        dsr === null ? 'Add your net salary to see this.'
        : dsr >= healthyBurden ? `Instalments below ${money(profile.netSalary * healthyBurden)} a month would be healthy. You pay ${money(s.instalments)}.`
        : `Below ${inUnit(healthyBurden, 'percent')} is healthy.`,
    },
    {
      id: 'debt', group: 'Flexibility', name: 'Debt against assets', term: 'Debt to Asset Ratio (Solvency)', unit: 'percent', value: debt,
      level: falling(debt, DEBT),
      formula: 'Total owed ÷ total assets',
      working: debt === null ? null : `${money(s.liabilities)} ÷ ${money(s.assets)}`,
      grades: fallingGrades(DEBT, 'percent'),
      question: 'How much of what you own is still owed to lenders?',
      advice: debt === null ? 'Add an asset to see this.' : `Below ${inUnit(DEBT[1], 'percent')} is healthy. Below ${inUnit(DEBT[2], 'percent')} is excellent.`,
    },
    {
      id: 'income', group: 'Wealth', name: 'Wealth for your age', term: 'Net Worth to Income Ratio', unit: 'times', value: income, level: rising(income, limits),
      formula: 'Net worth ÷ yearly gross salary',
      working: income === null ? null : `${money(s.netWorth)} ÷ ${money(profile.grossSalary * 12)}`,
      grades: risingGrades(limits, 'times'),
      gradesFor: ageGroup(s.age ?? 0),
      question: 'How many years of gross salary have you built up?',
      advice:
        income === null ? 'Add your gross salary to see this.'
        : nextIncome === undefined ? 'You are in the top band for your age.'
        : `The next level for your age starts at ${nextIncome}x your yearly salary.`,
    },
    {
      id: 'freedom', group: 'Wealth', name: 'Financial independence', term: 'Financial Independence Ratio', unit: 'percent', value: freedom, level: rising(freedom, FREEDOM),
      formula: '(Liquid assets + investments) × passive income rate ÷ yearly expenses',
      working: freedom === null ? null : `${money(s.investable)} × ${rate(profile.passiveIncomeRate)} ÷ ${money(outgoings * 12)}`,
      grades: risingGrades(FREEDOM, 'percent'),
      question: 'How much of your monthly expenses could your investments pay for today?',
      advice: freedom === null ? 'Add your monthly expenses to see this.' : 'At 100%, your investments could cover your monthly expenses.',
    },
  ]
}
