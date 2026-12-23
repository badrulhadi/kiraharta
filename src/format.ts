import { language } from './language'

const locale = () => (language() === 'ms' ? 'ms-MY' : 'en-MY')
// Both languages write whole amounts the same way.
const number = new Intl.NumberFormat('en-MY', { maximumFractionDigits: 0 })

export const money = (n: number) => `${Math.round(n) < 0 ? '−' : ''}RM ${number.format(Math.abs(n))}`
/** For graph axes, such as RM 1.5M, or RM 1.5J (juta) in Malay. */
export const compactMoney = (n: number) =>
  `RM ${new Intl.NumberFormat(locale(), { notation: 'compact', maximumFractionDigits: 2 }).format(n)}`
export const percent = (n: number) => `${Number((n * 100).toFixed(Math.abs(n) < 0.1 ? 1 : 0))}%`
export const rate = (n: number) => `${Number((n * 100).toFixed(3))}%`

export const monthYear = (d: Date) => d.toLocaleDateString(locale(), { month: 'short', year: 'numeric' })
export const fullDate = (d: Date) => d.toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })
export const list = (items: string[]) => new Intl.ListFormat(language() === 'ms' ? 'ms-MY' : 'en-GB').format(items)
