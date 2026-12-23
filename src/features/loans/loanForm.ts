import { z } from 'zod'
import { suggestions } from '../../data/suggestions'
import { dateText, parseDate } from '../../domain/dates'
import type { Loan } from '../../domain/types'
import { amountText, parseAmount, parseRate, rateText } from '../../forms/parse'
import { t } from '../../language'

/** Whole or half years, so the number of instalments is always whole. */
export function parseYears(text: string): number | null {
  const years = /^\s*\d{1,2}(\.[05])?\s*$/.test(text) ? Number(text) : 0
  return years > 0 && years <= 50 ? years : null
}

export const loanSchema = z
  .object({
    name: z.string().trim(),
    method: z.enum(['flat', 'reducing']),
    principal: z.string(),
    annualRate: z.string(),
    years: z.string(),
    startDate: z.string(),
  })
  .transform((form, ctx): Omit<Loan, 'id' | 'profileId'> => {
    const fail = (path: string, message: string) => ctx.addIssue({ code: 'custom', path: [path], message })
    if (!form.name) fail('name', t('Enter a name.', 'Masukkan nama.'))
    const principal = parseAmount(form.principal)
    if (!principal) fail('principal', t('Enter the amount you borrowed, such as 60,000.', 'Masukkan jumlah yang dipinjam, contohnya 60,000.'))
    const annualRate = parseRate(form.annualRate)
    if (annualRate === null) fail('annualRate', t('Enter a rate from 0 to 99, such as 2.3.', 'Masukkan kadar dari 0 hingga 99, contohnya 2.3.'))
    const years = parseYears(form.years)
    if (years === null) fail('years', t('Enter whole or half years, up to 50.', 'Masukkan tahun penuh atau setengah tahun, hingga 50.'))
    const startDate = parseDate(form.startDate)
    if (!startDate) fail('startDate', t('Enter the date the loan started.', 'Masukkan tarikh pinjaman bermula.'))
    else if (startDate > new Date()) fail('startDate', t('Enter a date that isn’t in the future.', 'Masukkan tarikh yang bukan pada masa depan.'))
    return {
      name: form.name, method: form.method,
      principal: principal ?? 0, annualRate: annualRate ?? 0, years: years ?? 0, startDate: startDate ?? new Date(),
    }
  })

export type LoanForm = z.input<typeof loanSchema>

export const emptyLoan: LoanForm = { name: '', method: 'flat', principal: '', annualRate: '', years: '', startDate: '' }

export const toLoanForm = (loan: Loan): LoanForm => ({
  name: loan.name,
  method: loan.method,
  principal: amountText(loan.principal),
  annualRate: rateText(loan.annualRate),
  years: String(loan.years),
  startDate: dateText(loan.startDate),
})

/** Starting points only. Lengths come from the original spreadsheet. */
export const loanPresets = (): LoanForm[] => [
  { ...emptyLoan, name: 'PTPTN', annualRate: suggestions.ptptnRate.value, years: '15' },
  { ...emptyLoan, name: t('Car loan', 'Pinjaman kereta'), annualRate: suggestions.carLoanRate.value, years: '7' },
  { ...emptyLoan, name: t('Home loan', 'Pinjaman rumah'), method: 'reducing', annualRate: suggestions.homeLoanRate.value, years: '30' },
  { ...emptyLoan, name: t('Personal loan', 'Pinjaman peribadi') },
]
