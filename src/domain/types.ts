export interface Profile {
  id: string
  name: string
  birthYear: number
  grossSalary: number
  netSalary: number
  employeeEpfRate: number
  employerEpfRate: number
  /** Everything spent in a month, including loan instalments. */
  monthlyExpenses: number
  retirementAge: number
  inflationRate: number
  /** Yearly income drawn from investments, as a share of their value. */
  passiveIncomeRate: number
}

export interface Asset {
  id: string
  profileId: string
  name: string
  balance: number
  liquid: boolean
  /** Grows towards retirement (EPF, ASB), unlike a car or home. */
  investment: boolean
  annualReturn: number
  /** 'epf' derives the contribution from salary and EPF rates. */
  monthlyContribution: number | 'epf'
  /** The part of an EPF balance in Akaun Persaraan, which EPF's savings targets are for. Optional. */
  epfRetirement?: number
}

export interface Loan {
  id: string
  profileId: string
  name: string
  method: 'flat' | 'reducing'
  principal: number
  annualRate: number
  years: number
  startDate: Date
}
