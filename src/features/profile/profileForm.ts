import { z } from 'zod'
import { suggestions } from '../../data/suggestions'
import type { Profile } from '../../domain/types'
import { amountText, parseAmount, parseRate, rateText } from '../../forms/parse'
import { t } from '../../language'

const whole = (text: string, min: number, max: number) => {
  const value = /^\s*\d{1,4}\s*$/.test(text) ? Number(text) : NaN
  return value >= min && value <= max ? value : null
}

export const profileSchema = z
  .object({
    name: z.string().trim(), birthYear: z.string(), grossSalary: z.string(), netSalary: z.string(),
    employeeEpfRate: z.string(), employerEpfRate: z.string(), monthlyExpenses: z.string(),
    retirementAge: z.string(), inflationRate: z.string(), passiveIncomeRate: z.string(),
  })
  .transform((form, ctx): Omit<Profile, 'id'> => {
    const read = (path: keyof typeof form, value: number | null, message: string) => {
      if (value === null) ctx.addIssue({ code: 'custom', path: [path], message })
      return value ?? 0
    }
    if (!form.name) ctx.addIssue({ code: 'custom', path: ['name'], message: t('Enter a name.', 'Masukkan nama.') })
    const thisYear = new Date().getFullYear()
    const amount = t('Enter an amount, or 0 if none.', 'Masukkan jumlah, atau 0 jika tiada.')
    const rate = t('Enter a rate from 0 to 99.', 'Masukkan kadar dari 0 hingga 99.')
    return {
      name: form.name,
      birthYear: read('birthYear', whole(form.birthYear, thisYear - 100, thisYear - 10), t('Enter a year, such as 1996.', 'Masukkan tahun, contohnya 1996.')),
      grossSalary: read('grossSalary', parseAmount(form.grossSalary), amount),
      netSalary: read('netSalary', parseAmount(form.netSalary), amount),
      employeeEpfRate: read('employeeEpfRate', parseRate(form.employeeEpfRate), rate),
      employerEpfRate: read('employerEpfRate', parseRate(form.employerEpfRate), rate),
      monthlyExpenses: read('monthlyExpenses', parseAmount(form.monthlyExpenses) || null, t('Enter what you usually spend in a month.', 'Masukkan perbelanjaan biasa anda dalam sebulan.')),
      retirementAge: read('retirementAge', whole(form.retirementAge, 18, 100), t('Enter an age from 18 to 100.', 'Masukkan umur dari 18 hingga 100.')),
      inflationRate: read('inflationRate', parseRate(form.inflationRate), rate),
      passiveIncomeRate: read('passiveIncomeRate', parseRate(form.passiveIncomeRate), rate),
    }
  })

export type ProfileForm = z.input<typeof profileSchema>

export const emptyProfile: ProfileForm = {
  name: '', birthYear: '', grossSalary: '', netSalary: '', monthlyExpenses: '',
  employeeEpfRate: suggestions.employeeEpfRate.value,
  employerEpfRate: suggestions.employerEpfRate.value,
  retirementAge: suggestions.retirementAge.value,
  inflationRate: suggestions.inflationRate.value,
  passiveIncomeRate: suggestions.passiveIncomeRate.value,
}

export const toProfileForm = (p: Profile): ProfileForm => ({
  name: p.name,
  birthYear: String(p.birthYear),
  grossSalary: amountText(p.grossSalary),
  netSalary: amountText(p.netSalary),
  employeeEpfRate: rateText(p.employeeEpfRate),
  employerEpfRate: rateText(p.employerEpfRate),
  monthlyExpenses: amountText(p.monthlyExpenses),
  retirementAge: String(p.retirementAge),
  inflationRate: rateText(p.inflationRate),
  passiveIncomeRate: rateText(p.passiveIncomeRate),
})
