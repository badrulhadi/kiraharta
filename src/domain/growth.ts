import { ageOn, futureValue, monthlyContribution } from './finance'
import type { Asset, Profile } from './types'
import { averageReturn, extraSavings } from './whatIf'

/** How far ahead to look once retirement age is reached. */
const RETIRED_YEARS = 10

export interface GrowthPoint {
  year: number
  age: number
  /** Today's balance plus contributions, without any returns. */
  saved: number
  total: number
}

export interface Growth {
  retired: boolean
  /** One point a year, starting today. */
  points: GrowthPoint[]
  investments: { id: string; name: string; annualReturn: number; monthly: number; now: number; later: number }[]
}

/** What to try on the Growth screen. Never saved. */
export interface GrowthChange {
  retirementAge: number
  /** Saved each month on top of current contributions. */
  extraMonthly: number
  /** How much all contributions rise each year, as a fraction. The first rise is after a year. */
  raise: number
}

/** Everything contributed after some years, when the yearly amount rises by `raise` each year. */
const contributed = (yearly: number, raise: number, years: number) =>
  raise === 0 ? yearly * years : (yearly * ((1 + raise) ** years - 1)) / raise

/** `futureValue` with a yearly amount that rises. */
function raisedValue(balance: number, yearly: number, annualReturn: number, raise: number, years: number) {
  if (raise === 0) return futureValue(balance, yearly, annualReturn, years)
  const difference = annualReturn - raise
  const perRinggit = Math.abs(difference) < 1e-9
    ? years * (1 + raise) ** (years - 1)
    : ((1 + annualReturn) ** years - (1 + raise) ** years) / difference
  return futureValue(balance, 0, annualReturn, years) + yearly * perRinggit
}

export function projectChange({ retirementAge, extraMonthly, raise }: GrowthChange, profile: Profile, assets: Asset[], on: Date, hidden?: ReadonlySet<string>): Growth {
  const all = extraMonthly > 0 ? [...assets, extraSavings(profile, extraMonthly, averageReturn(assets))] : assets
  return projectGrowth({ ...profile, retirementAge }, all, on, hidden, raise)
}

/**
 * Yearly value of everything counted towards retirement, until retirement age.
 * Ends on the same investment values as `projectRetirement`. Contributions stop at retirement.
 * IDs in `hidden` are left out of the points, but stay in `investments`.
 */
export function projectGrowth(profile: Profile, assets: Asset[], on: Date, hidden: ReadonlySet<string> = new Set(), raise = 0): Growth {
  const age = ageOn(profile, on)
  const retired = age >= profile.retirementAge
  const years = retired ? RETIRED_YEARS : profile.retirementAge - age
  const growing = assets
    .filter((a) => a.investment)
    .map((a) => ({ ...a, monthly: retired ? 0 : monthlyContribution(a, profile) }))
  const shown = growing.filter((a) => !hidden.has(a.id))
  const add = (value: (a: (typeof growing)[number]) => number) => shown.reduce((total, a) => total + value(a), 0)

  return {
    retired,
    points: Array.from({ length: years + 1 }, (_, y) => ({
      year: on.getFullYear() + y,
      age: age + y,
      saved: add((a) => a.balance + contributed(a.monthly * 12, raise, y)),
      total: add((a) => raisedValue(a.balance, a.monthly * 12, a.annualReturn, raise, y)),
    })),
    investments: growing.map((a) => ({
      id: a.id, name: a.name, annualReturn: a.annualReturn, monthly: a.monthly,
      now: a.balance, later: raisedValue(a.balance, a.monthly * 12, a.annualReturn, raise, years),
    })),
  }
}

/** Round axis values from zero up to at least `max`. */
export function axisTicks(max: number): number[] {
  if (max <= 0) return [0, 1]
  const rough = max / 4
  const size = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].find((n) => n * size >= rough)! * size
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step)
}
