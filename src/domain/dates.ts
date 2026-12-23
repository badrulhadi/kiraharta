/** Reads a date input as local midnight, so the day never shifts with the time zone. */
export function parseDate(text: string): Date | null {
  const [year, month, day] = text.split('-').map(Number)
  if (!year || !month || !day || year < 1950) return null
  const date = new Date(year, month - 1, day)
  return date.getMonth() === month - 1 ? date : null
}

export const dateText = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
