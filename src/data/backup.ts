import { z } from 'zod'
import { dateText, parseDate } from '../domain/dates'
import { includeInstalments } from '../domain/finance'
import { t } from '../language'
import { PROFILE_ID, type Records } from './db'
import { readLocal, saveLocal } from './local'

/** Version 1 left loan instalments out of monthly expenses. Version 3 added `epfRetirement`, which older files don't have. */
const VERSION = 3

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
      epfRetirement: amount.optional(),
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

type BackupResult = { ok: true; records: Records; createdAt: Date | null } | { ok: false; reason: string }

const notABackup = () => t('This isn’t a Kira Harta backup file.', 'Ini bukan fail sandaran Kira Harta.')

export function readBackup(text: string, on: Date): BackupResult {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return { ok: false, reason: notABackup() }
  }
  const file = envelope.safeParse(json)
  if (!file.success) return { ok: false, reason: notABackup() }
  if (file.data.version > VERSION) return { ok: false, reason: t('This backup is from a newer version of the app.', 'Sandaran ini daripada versi aplikasi yang lebih baharu.') }
  const records = recordsSchema.safeParse(json)
  if (!records.success) return { ok: false, reason: t('This backup is damaged, so nothing was restored.', 'Sandaran ini rosak, jadi tiada apa-apa dipulihkan.') }
  const { profile, assets, loans } = records.data
  const current = profile && file.data.version < 2 ? includeInstalments(profile, loans, on) : profile
  return { ok: true, records: { profile: current, assets, loans }, createdAt: parseDate(file.data.createdAt) }
}

export const lastBackup = () => parseDate(readLocal('last-backup') ?? '')

export function downloadBackup(records: Records) {
  const today = new Date()
  const url = URL.createObjectURL(new Blob([writeBackup(records, today)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `kiraharta-backup-${dateText(today)}.json`
  link.click()
  // Some browsers read the file after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  saveLocal('last-backup', dateText(today))
}
