import { expect, it } from 'vitest'
import { loans } from '../../data/sample'
import { emptyLoan, loanPresets, loanSchema, parseYears, toLoanForm } from './loanForm'

const issues = (form: object) =>
  loanSchema.safeParse({ ...toLoanForm(loans[1]!), ...form }).error?.issues.map((i) => i.path[0]) ?? []

it('keeps every loan unchanged when opened and saved', () => {
  for (const loan of [...loans, { ...loans[0]!, method: 'reducing' as const, principal: 1234.5, annualRate: 0.0425, years: 2.5 }]) {
    expect({ id: loan.id, profileId: loan.profileId, ...loanSchema.parse(toLoanForm(loan)) }).toEqual(loan)
  }
})

it('accepts whole and half years only', () => {
  expect(['7', '2.5', ' 30 ', '50'].map(parseYears)).toEqual([7, 2.5, 30, 50])
  expect(['', '0', '51', '1.3', '-2', 'x'].map(parseYears)).toEqual(Array(6).fill(null))
})

it('reports every invalid field at once', () => {
  expect(issues(emptyLoan)).toEqual(['name', 'principal', 'annualRate', 'years', 'startDate'])
})

it('rejects zero loans and impossible or future dates', () => {
  expect(issues({ principal: '0' })).toEqual(['principal'])
  expect(issues({ startDate: '2021-02-30' })).toEqual(['startDate'])
  expect(issues({ startDate: `${new Date().getFullYear() + 1}-01-01` })).toEqual(['startDate'])
  expect(issues({ annualRate: '0' })).toEqual([])
})

it('leaves only loan-specific details for the user to fill in', () => {
  for (const preset of loanPresets().slice(0, 3)) {
    expect(loanSchema.safeParse({ ...preset, principal: '1000', startDate: '2020-01-01' }).success).toBe(true)
  }
})
