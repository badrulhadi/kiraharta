// Lists the app's suggested values, most urgent first. Run with `npm run suggestions`.
import { epfBasicSavings, suggestions } from '../src/data/suggestions.ts'

const now = new Date()
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
const rows = [...Object.values(suggestions), { ...epfBasicSavings, value: `${epfBasicSavings.year} table` }]
  .map((s) => ({ ...s, due: s.checked === null || s.review <= today }))
  .sort((a, b) => Number(b.due) - Number(a.due) || a.review.localeCompare(b.review))

const print = (s) => {
  console.log(`  ${s.label}: ${s.value}`)
  console.log(`    ${s.checked ? `Checked ${s.checked}, review ${s.review}` : 'Never checked against a source'}`)
  console.log(`    Look for: ${s.lookFor}`)
  for (const url of s.sources) console.log(`    ${url}`)
}

const due = rows.filter((s) => s.due)
console.log(due.length ? `Needs checking (${due.length})` : 'Nothing needs checking.')
due.forEach(print)
console.log(`\nUp to date (${rows.length - due.length})`)
rows.filter((s) => !s.due).forEach(print)
console.log('\nUpdate them in src/data/suggestions.ts.')
