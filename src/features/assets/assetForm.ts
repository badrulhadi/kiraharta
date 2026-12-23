import { z } from 'zod'
import { suggestions } from '../../data/suggestions'
import type { Asset } from '../../domain/types'
import { amountText, parseAmount, parseRate, rateText } from '../../forms/parse'
import { suggestionInfo } from '../../forms/suggestionInfo'

/** Only EPF contributions follow salary. KWSP is its Malay name. */
export const isEpf = (name: string) => /\b(epf|kwsp)\b/i.test(name)

/** Cars and property are never liquid or counted towards retirement. Savings for one, or a property fund, can be. */
export const isCarOrProperty = (name: string) =>
  /\b(car|kereta|property|hartanah|house|rumah|apartment|condo|land)\b/i.test(name) &&
  !/\b(funds?|reits?|savings?|deposit|trust|shares|tabung|simpanan)\b/i.test(name)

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
    const { name } = form
    const locked = isCarOrProperty(name)
    const liquid = form.liquid && !locked
    const investment = form.investment && !locked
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
  balance: amountText(asset.balance),
  liquid: asset.liquid,
  investment: asset.investment,
  annualReturn: rateText(asset.annualReturn),
  fromSalary: asset.monthlyContribution === 'epf',
  monthlyContribution: asset.monthlyContribution === 'epf' ? '0' : amountText(asset.monthlyContribution),
})

const preset = (name: string, values: Partial<AssetForm>) => ({ ...emptyForm, name, ...values })
const item = { investment: false }

/** Starting points only. */
export const presets: AssetForm[] = [
  preset('EPF', { liquid: false, annualReturn: suggestions.epfReturn.value, fromSalary: true }),
  preset('ASB', { annualReturn: suggestions.asbReturn.value }),
  preset('Tabung Haji', { annualReturn: suggestions.tabungHajiReturn.value }),
  preset('Bank', { annualReturn: suggestions.bankReturn.value }),
  preset('Investment', { annualReturn: suggestions.investmentReturn.value }),
  preset('Gold', item),
  preset('Property', { ...item, liquid: false }),
  preset('Car', { ...item, liquid: false }),
]

/** The suggested return for assets with a published rate. */
const published = [
  { matches: isEpf, suggestion: suggestions.epfReturn },
  // ASB 2 and ASB 3 are separate funds with their own rates.
  { matches: (name: string) => /\basb\b(?!\s*\d)/i.test(name), suggestion: suggestions.asbReturn },
  { matches: (name: string) => /\btabung haji\b/i.test(name), suggestion: suggestions.tabungHajiReturn },
]

export function returnInfo(name: string) {
  const match = published.find((p) => p.matches(name))
  return match && suggestionInfo(match.suggestion)
}
