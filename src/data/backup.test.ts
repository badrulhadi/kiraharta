import { expect, it } from 'vitest'
import { readBackup, writeBackup } from './backup'
import { assets, loans, profile } from './sample'

const on = new Date(2026, 11, 22)
const records = { profile, assets, loans }
const file = writeBackup(records, on)
const change = (edit: (data: any) => void) => {
  const data = JSON.parse(file)
  edit(data)
  return readBackup(JSON.stringify(data), on)
}

it('restores exactly what was backed up', () => {
  expect(readBackup(file, on)).toEqual({ ok: true, records, createdAt: on })
  const empty = { profile: null, assets: [], loans: [] }
  expect(readBackup(writeBackup(empty, on), on)).toMatchObject({ ok: true, records: empty })
})

it('refuses files that are not backups', () => {
  for (const text of ['', 'hello', '[]', '{}', 'null', '{"app":"other","version":1,"createdAt":""}']) {
    expect(readBackup(text, on)).toEqual({ ok: false, reason: 'This isn’t a Kira Harta backup file.' })
  }
})

it('refuses damaged data instead of restoring part of it', () => {
  const edits: ((d: any) => void)[] = [
    (d) => delete d.loans,
    (d) => (d.assets[0].balance = '50000'),
    (d) => (d.assets[0].balance = -1),
    (d) => (d.assets[1].id = d.assets[0].id),
    (d) => (d.loans[0].startDate = '2021-02-30'),
    (d) => (d.loans[0].years = 0),
    (d) => (d.profile.birthYear = null),
  ]
  for (const edit of edits) expect(change(edit)).toMatchObject({ ok: false, reason: expect.stringContaining('damaged') })
})

it('explains when a backup is too new', () => {
  expect(change((d) => (d.version = 4))).toMatchObject({ ok: false, reason: expect.stringContaining('newer') })
})

it('keeps the Akaun Persaraan balance, and reads version 2 files without one', () => {
  const withPart = { ...records, assets: [{ ...assets[0]!, epfRetirement: 30000 }, ...assets.slice(1)] }
  expect(readBackup(writeBackup(withPart, on), on)).toMatchObject({ ok: true, records: withPart })
  expect(change((d) => (d.version = 2))).toEqual({ ok: true, records, createdAt: on })
})

it('adds loan instalments to expenses from version 1 backups', () => {
  expect(change((d) => (d.version = 1))).toMatchObject({ ok: true, records: { profile: { ...profile, monthlyExpenses: 3000.51 }, assets, loans } })
})
