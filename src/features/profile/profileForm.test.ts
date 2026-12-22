import { expect, it } from 'vitest'
import { profile } from '../../data/sample'
import { emptyProfile, profileSchema, toProfileForm } from './profileForm'

const issues = (form: object) =>
  profileSchema.safeParse({ ...toProfileForm(profile), ...form }).error?.issues.map((i) => i.path[0]) ?? []

it('keeps a profile unchanged when opened and saved', () => {
  expect({ id: profile.id, ...profileSchema.parse(toProfileForm(profile)) }).toEqual(profile)
})

it('asks only for personal details on first use', () => {
  expect(issues(emptyProfile)).toEqual(['name', 'birthYear', 'grossSalary', 'netSalary', 'monthlyExpenses'])
})

it('allows no income but needs living costs', () => {
  expect(issues({ grossSalary: '0', netSalary: '0' })).toEqual([])
  expect(issues({ monthlyExpenses: '0' })).toEqual(['monthlyExpenses'])
})

it('rejects impossible years and ages', () => {
  expect(issues({ birthYear: '96' })).toEqual(['birthYear'])
  expect(issues({ birthYear: String(new Date().getFullYear()) })).toEqual(['birthYear'])
  expect(issues({ retirementAge: '55.5' })).toEqual(['retirementAge'])
})
