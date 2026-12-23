import { money, rate } from '../format'
import { t } from '../language'
import type { Summary } from './finance'
import type { Profile } from './types'

/** One scale for every metric, weakest first. */
export const LEVELS = ['Weak', 'Fair', 'Strong', 'Excellent'] as const
export type Level = (typeof LEVELS)[number]

/** What each pair of metrics is about, in display order. */
export const GROUPS = ['Survival', 'Flexibility', 'Wealth'] as const

/** The levels and groups above are fixed names in the code. These are what people see. */
export const levelName = (level: Level) =>
  ({ Weak: t('Weak', 'Lemah'), Fair: t('Fair', 'Sederhana'), Strong: t('Strong', 'Kukuh'), Excellent: t('Excellent', 'Cemerlang') })[level]
export const groupName = (group: (typeof GROUPS)[number]) =>
  ({ Survival: t('Survival', 'Daya tahan'), Flexibility: t('Flexibility', 'Fleksibiliti'), Wealth: t('Wealth', 'Kekayaan') })[group]

export interface Metric {
  id: string
  group: (typeof GROUPS)[number]
  name: string
  /** The standard name, for looking it up. */
  term: string
  question: string
  /** Null when the ratio has no meaning, such as no income entered. */
  value: number | null
  /** The value rounded for display, without crossing into another grade. */
  shown: number | null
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

// Trimmed, because a result like 0.45000000000000007 would land past a 45% limit.
const divide = (a: number, b: number) => (b > 0 ? Number((a / b).toFixed(9)) : null)

/** Higher is better: each limit is the lowest value of the next level. */
const rising = ([fair, strong, excellent]: Limits) => (value: number): Level =>
  value >= excellent ? 'Excellent' : value >= strong ? 'Strong' : value >= fair ? 'Fair' : 'Weak'

/** Lower is better: above the first limit is Weak, and the others are the lowest Fair and Strong values. */
const falling = ([weak, fair, strong]: Limits) => (value: number): Level =>
  value > weak ? 'Weak' : value >= fair ? 'Fair' : value >= strong ? 'Strong' : 'Excellent'

/** 5.96 months would round to 6, which is the next grade, so it shows 5.9. */
function roundWithinGrade(value: number | null, unit: Unit, grade: (value: number) => Level | null): number | null {
  if (value === null) return null
  const scale = unit !== 'percent' ? 10 : Math.abs(value) < 0.1 ? 1000 : 100
  const rounded = Math.round(value * scale) / scale
  if (grade(rounded) === grade(value)) return rounded
  return (rounded > value ? Math.floor : Math.ceil)(value * scale) / scale
}

/** A metric's value, its level and how to show it, which always agree. */
const score = (value: number | null, unit: Unit, grade: (value: number) => Level | null) => ({
  unit, value, level: value === null ? null : grade(value), shown: roundWithinGrade(value, unit, grade),
})

const inUnit = (n: number, unit: Unit) =>
  unit === 'percent' ? `${Math.round(n * 100)}%` : unit === 'months' ? t(`${n} months`, `${n} bulan`) : `${n}x`

const orMore = (from: string) => t(`${from} or more`, `${from} atau lebih`)
const toUnder = (from: string, to: string) => t(`${from} to under ${to}`, `${from} hingga bawah ${to}`)
const toWithin = (from: string, to: string) => t(`${from} to ${to}`, `${from} hingga ${to}`)
const under = (limit: string) => t(`Under ${limit}`, `Bawah ${limit}`)

const risingGrades = ([fair, strong, excellent]: Limits, unit: Unit): Metric['grades'] => [
  { level: 'Excellent', range: orMore(inUnit(excellent, unit)) },
  { level: 'Strong', range: toUnder(inUnit(strong, unit), inUnit(excellent, unit)) },
  { level: 'Fair', range: toUnder(inUnit(fair, unit), inUnit(strong, unit)) },
  { level: 'Weak', range: under(inUnit(fair, unit)) },
]

const fallingGrades = ([weak, fair, strong]: Limits, unit: Unit): Metric['grades'] => [
  { level: 'Excellent', range: under(inUnit(strong, unit)) },
  { level: 'Strong', range: toUnder(inUnit(strong, unit), inUnit(fair, unit)) },
  { level: 'Fair', range: toWithin(inUnit(fair, unit), inUnit(weak, unit)) },
  { level: 'Weak', range: t(`Over ${inUnit(weak, unit)}`, `Melebihi ${inUnit(weak, unit)}`) },
]

const RUNWAY: Limits = [3, 6, 12]
const CASH = { fair: 0.1, strong: 0.15, idle: 0.65 }
const LOAN_BURDEN: Limits = [0.45, 0.35, 0.1]
const DEBT: Limits = [0.7, 0.4, 0.15]
const FREEDOM: Limits = [0.05, 0.5, 1]

const incomeLimits = (age: number): Limits =>
  age <= 30 ? [0.5, 1.5, 2.5] : age <= 40 ? [2, 4.5, 6.5] : age <= 50 ? [5, 9, 12] : [7, 12, 15]

const ageGroup = (age: number) =>
  age <= 30 ? t('age 30 and under', 'umur 30 dan ke bawah') : age <= 40 ? t('ages 31 to 40', 'umur 31 hingga 40') : age <= 50 ? t('ages 41 to 50', 'umur 41 hingga 50') : t('age 51 and over', 'umur 51 dan ke atas')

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
      id: 'liquidity', group: 'Survival', name: t('Emergency runway', 'Dana kecemasan'), term: t('Liquidity Ratio', 'Nisbah Kecairan (Liquidity Ratio)'), ...score(runway, 'months', rising(RUNWAY)),
      formula: t('Liquid assets ÷ monthly expenses', 'Aset cair ÷ perbelanjaan bulanan'),
      working: runway === null ? null : `${money(s.liquidAssets)} ÷ ${money(outgoings)}`,
      grades: risingGrades(RUNWAY, 'months'),
      question: t('How long could you pay your monthly expenses with no income?', 'Berapa lama anda boleh menanggung perbelanjaan bulanan tanpa pendapatan?'),
      advice:
        runway === null ? t('Add your monthly expenses to see this.', 'Masukkan perbelanjaan bulanan anda untuk melihat ini.')
        : runwayGoal === undefined ? t('You have a year or more covered.', 'Simpanan anda cukup untuk setahun atau lebih.')
        : t(`${money(Math.ceil(runwayGoal * outgoings - s.liquidAssets))} more in liquid savings gets you to ${runwayGoal} months.`, `Tambah ${money(Math.ceil(runwayGoal * outgoings - s.liquidAssets))} dalam simpanan cair untuk mencapai ${runwayGoal} bulan.`),
    },
    {
      id: 'cash-share', group: 'Survival', name: t('Accessible wealth', 'Kekayaan mudah dicapai'), term: t('Liquid Asset to Net Worth Ratio', 'Nisbah Aset Cair kepada Nilai Bersih Kekayaan (Liquid Asset to Net Worth Ratio)'),
      ...score(cashShare, 'percent', (share) => (share > CASH.idle ? 'Fair' : rising([CASH.fair, CASH.strong, Infinity])(share))),
      formula: t('Liquid assets ÷ net worth', 'Aset cair ÷ nilai bersih kekayaan'),
      working: cashShare === null ? null : `${money(s.liquidAssets)} ÷ ${money(s.netWorth)}`,
      grades: [
        { level: 'Strong', range: toWithin(inUnit(CASH.strong, 'percent'), inUnit(CASH.idle, 'percent')) },
        { level: 'Fair', range: t(`${inUnit(CASH.fair, 'percent')} to under ${inUnit(CASH.strong, 'percent')}, or over ${inUnit(CASH.idle, 'percent')}`, `${inUnit(CASH.fair, 'percent')} hingga bawah ${inUnit(CASH.strong, 'percent')}, atau melebihi ${inUnit(CASH.idle, 'percent')}`) },
        { level: 'Weak', range: under(inUnit(CASH.fair, 'percent')) },
      ],
      question: t('How much of your net worth can you reach quickly? This checks you aren’t asset rich but cash poor.', 'Berapa banyak nilai bersih kekayaan anda yang boleh dicapai dengan cepat? Ini memastikan anda bukan banyak harta tetapi kurang tunai.'),
      advice:
        cashShare === null ? t('This needs a net worth above zero.', 'Ini memerlukan nilai bersih kekayaan melebihi sifar.')
        : cashShare > CASH.idle ? t(`Above ${inUnit(CASH.idle, 'percent')} may mean cash is sitting idle.`, `Melebihi ${inUnit(CASH.idle, 'percent')} mungkin bermakna ada tunai yang tidak dimanfaatkan.`)
        : t(`The healthy range is ${inUnit(CASH.strong, 'percent')} to ${inUnit(CASH.idle, 'percent')}.`, `Julat yang sihat ialah ${inUnit(CASH.strong, 'percent')} hingga ${inUnit(CASH.idle, 'percent')}.`),
    },
    {
      id: 'dsr', group: 'Flexibility', name: t('Loan burden', 'Beban pinjaman'), term: t('Debt Service Ratio (DSR)', 'Nisbah Khidmat Hutang (Debt Service Ratio, DSR)'),
      ...score(dsr, 'percent', falling(LOAN_BURDEN)),
      formula: t('Monthly loan instalments ÷ net salary', 'Ansuran pinjaman bulanan ÷ gaji bersih'),
      working: dsr === null ? null : `${money(s.instalments)} ÷ ${money(profile.netSalary)}`,
      grades: fallingGrades(LOAN_BURDEN, 'percent'),
      question: t('How much of your take-home pay goes to loan instalments?', 'Berapa banyak gaji bersih anda digunakan untuk ansuran pinjaman?'),
      advice:
        dsr === null ? t('Add your net salary to see this.', 'Masukkan gaji bersih anda untuk melihat ini.')
        : dsr >= healthyBurden ? t(`Instalments below ${money(profile.netSalary * healthyBurden)} a month would be healthy. You pay ${money(s.instalments)}.`, `Ansuran bawah ${money(profile.netSalary * healthyBurden)} sebulan adalah sihat. Anda membayar ${money(s.instalments)}.`)
        : t(`Below ${inUnit(healthyBurden, 'percent')} is healthy.`, `Bawah ${inUnit(healthyBurden, 'percent')} adalah sihat.`),
    },
    {
      id: 'debt', group: 'Flexibility', name: t('Debt against assets', 'Hutang berbanding aset'), term: t('Debt to Asset Ratio (Solvency)', 'Nisbah Hutang kepada Aset (Debt to Asset Ratio, Solvency)'),
      ...score(debt, 'percent', falling(DEBT)),
      formula: t('Total owed ÷ total assets', 'Jumlah hutang ÷ jumlah aset'),
      working: debt === null ? null : `${money(s.liabilities)} ÷ ${money(s.assets)}`,
      grades: fallingGrades(DEBT, 'percent'),
      question: t('How much of what you own is still owed to lenders?', 'Berapa banyak daripada harta anda yang masih dihutang?'),
      advice: debt === null ? t('Add an asset to see this.', 'Tambah aset untuk melihat ini.') : t(`Below ${inUnit(DEBT[1], 'percent')} is healthy. Below ${inUnit(DEBT[2], 'percent')} is excellent.`, `Bawah ${inUnit(DEBT[1], 'percent')} adalah sihat. Bawah ${inUnit(DEBT[2], 'percent')} adalah cemerlang.`),
    },
    {
      id: 'income', group: 'Wealth', name: t('Wealth for your age', 'Kekayaan ikut umur'), term: t('Net Worth to Income Ratio', 'Nisbah Nilai Bersih Kekayaan kepada Pendapatan (Net Worth to Income Ratio)'), ...score(income, 'times', rising(limits)),
      formula: t('Net worth ÷ yearly gross salary', 'Nilai bersih kekayaan ÷ gaji kasar setahun'),
      working: income === null ? null : `${money(s.netWorth)} ÷ ${money(profile.grossSalary * 12)}`,
      grades: risingGrades(limits, 'times'),
      gradesFor: ageGroup(s.age ?? 0),
      question: t('How many years of gross salary have you built up?', 'Berapa tahun gaji kasar yang telah anda kumpulkan?'),
      advice:
        income === null ? t('Add your gross salary to see this.', 'Masukkan gaji kasar anda untuk melihat ini.')
        : nextIncome === undefined ? t('You are in the top band for your age.', 'Anda berada di tahap tertinggi untuk umur anda.')
        : t(`The next level for your age starts at ${nextIncome}x your yearly salary.`, `Tahap seterusnya untuk umur anda bermula pada ${nextIncome}x gaji setahun.`),
    },
    {
      id: 'freedom', group: 'Wealth', name: t('Financial independence', 'Kebebasan kewangan'), term: t('Financial Independence Ratio', 'Nisbah Kebebasan Kewangan (Financial Independence Ratio)'), ...score(freedom, 'percent', rising(FREEDOM)),
      formula: t('(Liquid assets + investments) × passive income rate ÷ yearly expenses', '(Aset cair + pelaburan) × kadar pendapatan pasif ÷ perbelanjaan setahun'),
      working: freedom === null ? null : `${money(s.investable)} × ${rate(profile.passiveIncomeRate)} ÷ ${money(outgoings * 12)}`,
      grades: risingGrades(FREEDOM, 'percent'),
      question: t('How much of your monthly expenses could your investments pay for today?', 'Berapa banyak perbelanjaan bulanan yang boleh ditanggung oleh pelaburan anda hari ini?'),
      advice: freedom === null
          ? t('Add your monthly expenses to see this.', 'Masukkan perbelanjaan bulanan anda untuk melihat ini.')
          : t('At 100%, your investments could cover your monthly expenses.', 'Pada 100%, pelaburan anda boleh menanggung perbelanjaan bulanan anda.'),
    },
  ]
}
