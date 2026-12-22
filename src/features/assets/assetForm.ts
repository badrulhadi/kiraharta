import { z } from 'zod'
import type { Asset } from '../../domain/types'
import { parseAmount, parseRate, rateText } from '../../forms/parse'

/** Only EPF contributions follow salary. KWSP is its Malay name. */
export const isEpf = (name: string) => /\b(epf|kwsp)\b/i.test(name)

export const assetSchema = z
  .object({
    name: z.string().trim(),
    balance: z.string(),
    liquid: z.boolean(),
    investment: z.boolean(),
    annualReturn: z.string(),
    fromSalary: z.boolean(),
    monthlyContribution: z.string(),
  })
  .transform((form, ctx): Omit<Asset, 'id' | 'profileId'> => {
    const read = (path: 'balance' | 'annualReturn' | 'monthlyContribution', value: number | null, message: string) => {
      if (value === null) ctx.addIssue({ code: 'custom', path: [path], message })
      return value ?? 0
    }
    const { name, liquid, investment } = form
    // Checked here, not on the field, so all problems are reported at once.
    if (!name) ctx.addIssue({ code: 'custom', path: ['name'], message: 'Enter a name.' })
    const balance = read('balance', parseAmount(form.balance), 'Enter an amount, such as 5,000 or 5000.50.')
    if (!investment) return { name, liquid, investment, balance, annualReturn: 0, monthlyContribution: 0 }
    return {
      name, liquid, investment, balance,
      annualReturn: read('annualReturn', parseRate(form.annualReturn), 'Enter a rate from 0 to 99, such as 5.5.'),
      monthlyContribution: form.fromSalary && isEpf(name)
        ? 'epf'
        : read('monthlyContribution', parseAmount(form.monthlyContribution), 'Enter an amount, or 0 if you add nothing.'),
    }
  })

export type AssetForm = z.input<typeof assetSchema>

export const emptyForm: AssetForm = {
  name: '', balance: '', liquid: true, investment: true, annualReturn: '0', fromSalary: false, monthlyContribution: '0',
}

export const toForm = (asset: Asset): AssetForm => ({
  name: asset.name,
  balance: String(asset.balance),
  liquid: asset.liquid,
  investment: asset.investment,
  annualReturn: rateText(asset.annualReturn),
  fromSalary: asset.monthlyContribution === 'epf',
  monthlyContribution: asset.monthlyContribution === 'epf' ? '0' : String(asset.monthlyContribution),
})

const preset = (name: string, values: Partial<AssetForm>) => ({ ...emptyForm, name, ...values })
const item = { investment: false }

/** Starting points only. Return rates come from the original spreadsheet. */
export const presets: AssetForm[] = [
  preset('EPF', { liquid: false, annualReturn: '5.5', fromSalary: true }),
  preset('ASB', { annualReturn: '5' }),
  preset('Tabung Haji', { annualReturn: '3.1' }),
  preset('Bank', { annualReturn: '3' }),
  preset('Investment', { annualReturn: '7.5' }),
  preset('Gold', item),
  preset('Property', { ...item, liquid: false }),
  preset('Car', { ...item, liquid: false }),
]
