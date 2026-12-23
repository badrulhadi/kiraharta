import Dexie, { type EntityTable } from 'dexie'
import { useLiveQuery } from 'dexie-react-hooks'
import { includeInstalments } from '../domain/finance'
import type { Asset, Loan, Profile } from '../domain/types'

/** The only profile for now. Every record carries it, so more can be added later. */
export const PROFILE_ID = 'me'

/** The only module that knows how data is stored, so storage can change later. */
const db = new Dexie('kiraharta') as Dexie & {
  profiles: EntityTable<Profile, 'id'>
  assets: EntityTable<Asset, 'id'>
  loans: EntityTable<Loan, 'id'>
}
db.version(1).stores({ assets: 'id, profileId' })
db.version(2).stores({ loans: 'id, profileId' })
db.version(3).stores({ profiles: 'id' })
// Monthly expenses used to leave out loan instalments.
db.version(4).upgrade(async (tx) => {
  const loans = await tx.table<Loan>('loans').toArray()
  await tx.table<Profile>('profiles').toCollection().modify((profile) => {
    const mine = loans.filter((loan) => loan.profileId === profile.id)
    profile.monthlyExpenses = includeInstalments(profile, mine, new Date()).monthlyExpenses
  })
})

export interface Records {
  /** Null until the user fills in their profile. */
  profile: Profile | null
  assets: Asset[]
  loans: Loan[]
}

export const isEmpty = ({ profile, assets, loans }: Records) => !profile && assets.length + loans.length === 0

const readRecords = () =>
  db.transaction('r', db.profiles, db.assets, db.loans, async (): Promise<Records> => {
    const mine = { profileId: PROFILE_ID }
    const [profile, assets, loans] = await Promise.all([
      db.profiles.get(PROFILE_ID),
      db.assets.where(mine).toArray(),
      db.loans.where(mine).toArray(),
    ])
    return { profile: profile ?? null, assets, loans }
  })

/** Undefined while loading, null when the browser blocks storage. */
export const useRecords = (): Records | null | undefined => useLiveQuery(() => readRecords().catch(() => null), [])

/** Asks the browser not to clear this data when space runs low. It may refuse. */
const keepData = () => void navigator.storage?.persist?.().catch(() => false)

export async function saveProfile(profile: Profile) {
  await db.profiles.put(profile)
  keepData()
}

export async function saveAsset(asset: Asset) {
  await db.assets.put(asset)
  keepData()
}

export async function saveLoan(loan: Loan) {
  await db.loans.put(loan)
  keepData()
}

export const deleteAsset = (id: string) => db.assets.delete(id)
export const deleteLoan = (id: string) => db.loans.delete(id)

/** One transaction: if any part fails, the existing data stays as it was. */
export async function replaceRecords({ profile, assets, loans }: Records) {
  await db.transaction('rw', db.profiles, db.assets, db.loans, async () => {
    await Promise.all([db.profiles.clear(), db.assets.clear(), db.loans.clear()])
    if (profile) await db.profiles.add(profile)
    await db.assets.bulkAdd(assets)
    await db.loans.bulkAdd(loans)
  })
  keepData()
}

/** Unlike crypto.randomUUID, this also works when testing over plain http on a phone. */
export const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
