import { ageOn, futureValue, monthlyContribution } from './finance'
import type { Asset, Profile } from './types'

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

/**
 * Yearly value of everything counted towards retirement, until retirement age.
 * Ends on the same investment values as `projectRetirement`. Contributions stop at retirement.
 */
export function projectGrowth(profile: Profile, assets: Asset[], on: Date): Growth {
  const age = ageOn(profile, on)
  const retired = age >= profile.retirementAge
  const years = retired ? RETIRED_YEARS : profile.retirementAge - age
  const growing = assets
    .filter((a) => a.investment)
    .map((a) => ({ ...a, monthly: retired ? 0 : monthlyContribution(a, profile) }))
  const add = (value: (a: (typeof growing)[number]) => number) => growing.reduce((total, a) => total + value(a), 0)

  return {
    retired,
    points: Array.from({ length: years + 1 }, (_, y) => ({
      year: on.getFullYear() + y,
      age: age + y,
      saved: add((a) => a.balance + a.monthly * 12 * y),
      total: add((a) => futureValue(a.balance, a.monthly * 12, a.annualReturn, y)),
    })),
    investments: growing.map((a) => ({
      id: a.id, name: a.name, annualReturn: a.annualReturn, monthly: a.monthly,
      now: a.balance, later: futureValue(a.balance, a.monthly * 12, a.annualReturn, years),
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
