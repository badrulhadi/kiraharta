/** Accepts what people type or paste, such as "RM 50,000.50". */
export function parseAmount(text: string): number | null {
  const clean = text.replace(/^\s*rm/i, '').replace(/[,\s]/g, '')
  return /^\d{1,12}(\.\d{1,2})?$/.test(clean) ? Number(clean) : null
}

/** Adds thousands commas to a number that may be half typed. Anything else is left for validation to explain. */
export function groupDigits(text: string): string {
  if (!/^[\d,]+(\.\d*)?$/.test(text)) return text
  const [whole = '', decimals] = text.replace(/,/g, '').split('.')
  return whole.replace(/\B(?=(\d{3})+$)/g, ',') + (decimals === undefined ? '' : `.${decimals}`)
}

/** Where the cursor belongs in the grouped text: after the same characters, not counting commas. */
export function groupedCaret(text: string, caret: number, grouped: string): number {
  let left = text.slice(0, caret).replace(/,/g, '').length
  let position = 0
  while (left > 0 && position < grouped.length) if (grouped[position++] !== ',') left--
  return position
}

export const amountText = (amount: number) => groupDigits(String(amount))

export function parseRate(text: string): number | null {
  const clean = text.replace(/[%\s]/g, '')
  if (!/^\d{1,2}(\.\d{1,3})?$/.test(clean)) return null
  return Number((Number(clean) / 100).toFixed(5))
}

export const rateText = (rate: number) => String(Number((rate * 100).toFixed(3)))

/** Reads a date input as local midnight, so the day never shifts with the time zone. */
export function parseDate(text: string): Date | null {
  const [year, month, day] = text.split('-').map(Number)
  if (!year || !month || !day || year < 1950) return null
  const date = new Date(year, month - 1, day)
  return date.getMonth() === month - 1 ? date : null
}

export const dateText = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
