/** Accepts what people type or paste, such as "RM 50,000.50". */
export function parseAmount(text: string): number | null {
  const clean = text.replace(/^\s*rm/i, '').replace(/[,\s]/g, '')
  return /^\d{1,12}(\.\d{1,2})?$/.test(clean) ? Number(clean) : null
}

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
