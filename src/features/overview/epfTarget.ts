import { epfBasicSavings } from '../../data/suggestions'
import { ageOn } from '../../domain/finance'
import type { Asset, Profile } from '../../domain/types'

/** At 55, EPF merges Akaun Persaraan with other savings, so the comparison no longer holds. */
const LAST_AGE = 54

/** EPF's Basic Savings for the user's age, or null when it doesn't apply. */
export function epfTarget(profile: Profile, on: Date) {
  const age = ageOn(profile, on)
  const amount = age > LAST_AGE ? undefined : epfBasicSavings.amounts[age - epfBasicSavings.firstAge]
  return amount === undefined ? null : { age, amount }
}

/** Akaun Persaraan across all EPF assets, or null when none has it filled in. */
export function epfRetirement(assets: Asset[]) {
  const parts = assets.flatMap((asset) => asset.epfRetirement ?? [])
  return parts.length ? parts.reduce((sum, part) => sum + part, 0) : null
}

/** Where savings and the target fall on the bar, from 0 to 1. The target is in the middle unless savings are far past it. */
export function barShares(saved: number, target: number) {
  const full = Math.max(target * 2, saved * 1.15)
  return { saved: saved / full, target: target / full }
}
