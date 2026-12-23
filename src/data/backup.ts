import { z } from 'zod'
import { includeInstalments } from '../domain/finance'
import { dateText, parseDate } from '../forms/parse'
import { PROFILE_ID, type Records } from './db'

/** Version 1 left loan instalments out of monthly expenses. */
const VERSION = 2

const id = z.string().min(1).max(100)
const name = z.string().min(1).max(60)
const amount = z.number().min(0).max(1e12)
const share = z.number().min(0).max(1)
const owner = z.string().transform(() => PROFILE_ID)
const unique = (items: { id: string }[]) => new Set(items.map((item) => item.id)).size === items.length

const recordsSchema = z.object({
  profile: z
    .object({
      id: owner, name, birthYear: z.int().min(1900).max(2200), grossSalary: amount, netSalary: amount,
      employeeEpfRate: share, employerEpfRate: share, monthlyExpenses: amount,
      retirementAge: z.int().min(18).max(100), inflationRate: share, passiveIncomeRate: share,
    })
    .nullable(),
  assets: z
    .array(z.object({
      id, profileId: owner, name, balance: amount, liquid: z.boolean(), investment: z.boolean(),
      annualReturn: share, monthlyContribution: z.union([amount, z.literal('epf')]),
    }))
    .refine(unique),
  loans: z
    .array(z.object({
      id, profileId: owner, name, method: z.enum(['flat', 'reducing']), principal: amount, annualRate: share,
      years: z.number().min(0.5).max(50),
      startDate: z.string().transform((text, ctx) => {
        const date = parseDate(text)
        if (!date) ctx.addIssue({ code: 'custom', message: 'Invalid date' })
        return date ?? new Date()
      }),
    }))
    .refine(unique),
})

const envelope = z.object({ app: z.literal('kiraharta'), version: z.int(), createdAt: z.string() })

export function writeBackup({ profile, assets, loans }: Records, on: Date): string {
  return JSON.stringify(
    {
      app: 'kiraharta', version: VERSION, createdAt: dateText(on),
      profile, assets,
      // Plain dates, so a backup restored in another time zone keeps the same day.
      loans: loans.map((loan) => ({ ...loan, startDate: dateText(loan.startDate) })),
    },
    null, 2,
  )
}

export type BackupResult = { ok: true; records: Records; createdAt: Date | null } | { ok: false; reason: string }

export function readBackup(text: string, on: Date): BackupResult {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return { ok: false, reason: 'This isn’t a Kira Harta backup file.' }
  }
  const file = envelope.safeParse(json)
  if (!file.success) return { ok: false, reason: 'This isn’t a Kira Harta backup file.' }
  if (file.data.version > VERSION) return { ok: false, reason: 'This backup is from a newer version of the app.' }
  const records = recordsSchema.safeParse(json)
  if (!records.success) return { ok: false, reason: 'This backup is damaged, so nothing was restored.' }
  const { profile, assets, loans } = records.data
  const current = profile && file.data.version < 2 ? includeInstalments(profile, loans, on) : profile
  return { ok: true, records: { profile: current, assets, loans }, createdAt: parseDate(file.data.createdAt) }
}

const KEY = 'last-backup'

export function lastBackup(): Date | null {
  try {
    return parseDate(localStorage.getItem(KEY) ?? '')
  } catch {
    return null
  }
}

export function forgetLastBackup() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing was stored if storage is blocked.
  }
}

export function downloadBackup(records: Records) {
  const today = new Date()
  const url = URL.createObjectURL(new Blob([writeBackup(records, today)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `kiraharta-backup-${dateText(today)}.json`
  link.click()
  // Some browsers read the file after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  try {
    localStorage.setItem(KEY, dateText(today))
  } catch {
    // Only the last backup date is lost.
  }
}
