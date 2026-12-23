const number = new Intl.NumberFormat('en-MY', { maximumFractionDigits: 0 })

export const money = (n: number) => `${Math.round(n) < 0 ? '−' : ''}RM ${number.format(Math.abs(n))}`
const compact = new Intl.NumberFormat('en-MY', { notation: 'compact', maximumFractionDigits: 2 })

/** For graph axes, such as RM 500K. */
export const compactMoney = (n: number) => `RM ${compact.format(n)}`
export const percent = (n: number) => `${Number((n * 100).toFixed(Math.abs(n) < 0.1 ? 1 : 0))}%`
export const monthYear = (d: Date) => d.toLocaleDateString('en-MY', { month: 'short', year: 'numeric' })
export const fullDate = (d: Date) => d.toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' })
export const rate = (n: number) => `${Number((n * 100).toFixed(3))}%`
