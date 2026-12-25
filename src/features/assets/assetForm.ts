import { z } from 'zod'
import { suggestions } from '../../data/suggestions'
import type { Asset } from '../../domain/types'
import { amountText, parseAmount, parseRate, rateText } from '../../forms/parse'
import { suggestionInfo } from '../../forms/suggestionInfo'
import { t } from '../../language'

/** Only EPF contributions follow salary. KWSP is its Malay name. */
export const isEpf = (name: string) => /\b(epf|kwsp)\b/i.test(name)

/** Cars and property are never liquid or counted towards retirement. Savings for one, or a property fund, can be. */
export const isCarOrProperty = (name: string) =>
  /\b(car|kereta|property|hartanah|house|rumah|apartment|pangsapuri|condo|kondo|land|tanah)\b/i.test(name) &&
  !/\b(funds?|reits?|savings?|deposit|trust|shares|tabung|simpanan|dana|amanah|saham)\b/i.test(name)

export const assetSchema = z
  .object({
    name: z.string().trim(),
    balance: z.string(),
    epfRetirement: z.string(),
    liquid: z.boolean(),
    investment: z.boolean(),
    annualReturn: z.string(),
    fromSalary: z.boolean(),
    monthlyContribution: z.string(),
  })
  .transform((form, ctx): Omit<Asset, 'id' | 'profileId'> => {
    const read = (path: 'balance' | 'epfRetirement' | 'annualReturn' | 'monthlyContribution', value: number | null, message: string) => {
      if (value === null) ctx.addIssue({ code: 'custom', path: [path], message })
      return value ?? 0
    }
    const { name } = form
    const locked = isCarOrProperty(name)
    const liquid = form.liquid && !locked
    const investment = form.investment && !locked
    // Checked here, not on the field, so all problems are reported at once.
    if (!name) ctx.addIssue({ code: 'custom', path: ['name'], message: t('Enter a name.', 'Masukkan nama.') })
    const balance = read('balance', parseAmount(form.balance), t('Enter an amount, such as 5,000 or 5000.50.', 'Masukkan jumlah, contohnya 5,000 atau 5000.50.'))
    // Left out when blank, because it's optional and unknown isn't zero.
    const epf: Pick<Asset, 'epfRetirement'> = {}
    if (isEpf(name) && form.epfRetirement.trim()) {
      const part = parseAmount(form.epfRetirement)
      const tooMuch = part !== null && part > (parseAmount(form.balance) ?? Infinity)
      epf.epfRetirement = read('epfRetirement', tooMuch ? null : part, tooMuch
        ? t('This can’t be more than your total EPF balance.', 'Jumlah ini tidak boleh melebihi jumlah baki KWSP anda.')
        : t('Enter an amount, such as 5,000, or leave it empty.', 'Masukkan jumlah, contohnya 5,000, atau biarkan kosong.'))
    }
    if (!investment) return { name, liquid, investment, balance, ...epf, annualReturn: 0, monthlyContribution: 0 }
    return {
      name, liquid, investment, balance, ...epf,
      annualReturn: read('annualReturn', parseRate(form.annualReturn), t('Enter a rate from 0 to 99, such as 5.5.', 'Masukkan kadar dari 0 hingga 99, contohnya 5.5.')),
      monthlyContribution: form.fromSalary && isEpf(name)
        ? 'epf'
        : read('monthlyContribution', parseAmount(form.monthlyContribution), t('Enter an amount, or 0 if you add nothing.', 'Masukkan jumlah, atau 0 jika tiada.')),
    }
  })

export type AssetForm = z.input<typeof assetSchema>

export const emptyForm: AssetForm = {
  name: '', balance: '', epfRetirement: '', liquid: true, investment: true, annualReturn: '0', fromSalary: false, monthlyContribution: '0',
}

export const toForm = (asset: Asset): AssetForm => ({
  name: asset.name,
  balance: amountText(asset.balance),
  epfRetirement: asset.epfRetirement === undefined ? '' : amountText(asset.epfRetirement),
  liquid: asset.liquid,
  investment: asset.investment,
  annualReturn: rateText(asset.annualReturn),
  fromSalary: asset.monthlyContribution === 'epf',
  monthlyContribution: asset.monthlyContribution === 'epf' ? '0' : amountText(asset.monthlyContribution),
})

const preset = (name: string, values: Partial<AssetForm>) => ({ ...emptyForm, name, ...values })
const item = { investment: false }

/** Starting points only. The names must still be recognised by the checks above in both languages. */
export const assetPresets = (): AssetForm[] => [
  preset(t('EPF', 'KWSP'), { liquid: false, annualReturn: suggestions.epfReturn.value, fromSalary: true }),
  preset('ASB', { annualReturn: suggestions.asbReturn.value }),
  preset('Tabung Haji', { annualReturn: suggestions.tabungHajiReturn.value }),
  preset('Bank', { annualReturn: suggestions.bankReturn.value }),
  preset(t('Investment', 'Pelaburan'), { annualReturn: suggestions.investmentReturn.value }),
  preset(t('Gold', 'Emas'), item),
  preset(t('Property', 'Hartanah'), { ...item, liquid: false }),
  preset(t('Car', 'Kereta'), { ...item, liquid: false }),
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
