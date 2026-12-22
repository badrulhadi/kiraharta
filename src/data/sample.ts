import type { Asset, Loan, Profile } from '../domain/types'

/** Profile 1 from the original spreadsheet. Used only by tests, to compare results with it. */
const profileId = 'me'

export const profile: Profile = {
  id: profileId, name: 'Sample profile', birthYear: 1996, grossSalary: 2500, netSalary: 2189.5,
  employeeEpfRate: 0.11, employerEpfRate: 0.13, monthlyExpenses: 2000, retirementAge: 55,
  inflationRate: 0.025, passiveIncomeRate: 0.045,
}

export const assets: Asset[] = [
  { id: 'epf', profileId, name: 'EPF', balance: 50000, liquid: false, investment: true, annualReturn: 0.055, monthlyContribution: 'epf' },
  { id: 'car', profileId, name: 'Car', balance: 30000, liquid: false, investment: false, annualReturn: 0, monthlyContribution: 0 },
  { id: 'th', profileId, name: 'Tabung Haji', balance: 1000, liquid: true, investment: true, annualReturn: 0.031, monthlyContribution: 0 },
]

export const loans: Loan[] = [
  { id: 'ptptn', profileId, name: 'PTPTN', method: 'flat', principal: 26800, annualRate: 0.01, years: 15, startDate: new Date(2020, 2, 1) },
  { id: 'car-loan', profileId, name: 'Car loan', method: 'flat', principal: 60000, annualRate: 0.023, years: 7, startDate: new Date(2021, 2, 1) },
]
