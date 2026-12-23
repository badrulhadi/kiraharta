import type { Asset, Loan, Profile } from './types'

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

export const ageOn = (profile: Profile, on: Date) => on.getFullYear() - profile.birthYear

/** Whole months elapsed, never negative. */
export function monthsBetween(from: Date, to: Date): number {
  const months = (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth()
  return Math.max(0, to.getDate() < from.getDate() ? months - 1 : months)
}

export function monthlyInstalment(loan: Loan): number {
  const months = loan.years * 12
  if (months <= 0) return 0
  if (loan.method === 'flat') return (loan.principal * (1 + loan.annualRate * loan.years)) / months
  const rate = loan.annualRate / 12
  if (rate === 0) return loan.principal / months
  return (loan.principal * rate) / (1 - (1 + rate) ** -months)
}

export const loanEnd = (loan: Loan) =>
  new Date(loan.startDate.getFullYear(), loan.startDate.getMonth() + loan.years * 12, 1)

/** Assumes every instalment was paid on time. Flat-rate balances include unpaid interest. */
export function loanBalance(loan: Loan, on: Date): number {
  const months = loan.years * 12
  const paid = monthsBetween(loan.startDate, on)
  if (paid >= months) return 0
  const instalment = monthlyInstalment(loan)
  if (loan.method === 'flat') return instalment * (months - paid)
  const rate = loan.annualRate / 12
  if (rate === 0) return loan.principal - instalment * paid
  const growth = (1 + rate) ** paid
  return Math.max(0, loan.principal * growth - (instalment * (growth - 1)) / rate)
}

/** What all unfinished loans cost each month. */
export const totalInstalments = (loans: Loan[], on: Date) =>
  sum(loans.filter((l) => loanBalance(l, on) > 0).map(monthlyInstalment))

/** Monthly expenses that remain once every loan is paid off. Zero means the entered expenses can't include the instalments. */
export const expensesWithoutLoans = (profile: Profile, loans: Loan[], on: Date) =>
  Math.max(0, profile.monthlyExpenses - totalInstalments(loans, on))

/** For profiles saved when expenses left out instalments. */
export const includeInstalments = (profile: Profile, loans: Loan[], on: Date): Profile =>
  ({ ...profile, monthlyExpenses: Math.round((profile.monthlyExpenses + totalInstalments(loans, on)) * 100) / 100 })

export function monthlyContribution(asset: Pick<Asset, 'monthlyContribution'>, profile: Profile): number {
  return asset.monthlyContribution === 'epf'
    ? profile.grossSalary * (profile.employeeEpfRate + profile.employerEpfRate)
    : asset.monthlyContribution
}

/** Yearly compounding, with contributions added at each year end. */
export function futureValue(balance: number, yearly: number, rate: number, years: number): number {
  if (rate === 0) return balance + yearly * years
  const growth = (1 + rate) ** years
  return balance * growth + (yearly * (growth - 1)) / rate
}

export interface Summary {
  /** Null until a profile exists. */
  age: number | null
  assets: number
  liabilities: number
  netWorth: number
  liquidAssets: number
  /** Assets able to produce income: everything liquid, plus investments such as EPF. */
  investable: number
  instalments: number
}

export function summarise(profile: Profile | null, assets: Asset[], loans: Loan[], on: Date): Summary {
  const total = sum(assets.map((a) => a.balance))
  const liabilities = sum(loans.map((l) => loanBalance(l, on)))
  return {
    age: profile && ageOn(profile, on),
    assets: total,
    liabilities,
    netWorth: total - liabilities,
    liquidAssets: sum(assets.filter((a) => a.liquid).map((a) => a.balance)),
    investable: sum(assets.filter((a) => a.liquid || a.investment).map((a) => a.balance)),
    instalments: totalInstalments(loans, on),
  }
}

export interface Retirement {
  age: number
  year: number
  /** Years from now until retirement. */
  years: number
  investments: { id: string; name: string; value: number }[]
  loansLeft: number
  netWorth: number
  passiveIncome: number
  expenses: number
  /** Positive when passive income falls short of expenses. */
  gap: number
}

/**
 * Retirement expenses leave out loan instalments. Anything still owed by then is taken off net worth instead.
 * `monthlyExpenses` is in today's ringgit.
 */
export function projectRetirement(
  profile: Profile, assets: Asset[], loans: Loan[], on: Date, monthlyExpenses = expensesWithoutLoans(profile, loans, on),
): Retirement {
  const age = ageOn(profile, on)
  const years = Math.max(0, profile.retirementAge - age)
  const year = on.getFullYear() + years
  const start = years === 0 ? on : new Date(year, 0, 1)
  const investments = assets
    .filter((a) => a.investment)
    .map((a) => ({
      id: a.id,
      name: a.name,
      value: futureValue(a.balance, monthlyContribution(a, profile) * 12, a.annualReturn, years),
    }))
  const loansLeft = sum(loans.map((l) => loanBalance(l, start)))
  const netWorth = sum(investments.map((i) => i.value)) - loansLeft
  const passiveIncome = (Math.max(0, netWorth) * profile.passiveIncomeRate) / 12
  const expenses = monthlyExpenses * (1 + profile.inflationRate) ** years
  return { age: age + years, year, years, investments, loansLeft, netWorth, passiveIncome, expenses, gap: expenses - passiveIncome }
}
