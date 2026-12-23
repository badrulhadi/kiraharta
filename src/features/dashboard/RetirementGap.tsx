import type { ReactNode } from 'react'
import type { Retirement } from '../../domain/finance'
import { money, percent } from '../../format'
import { card } from '../../ui'

export function RetirementGap({ outlook, children }: { outlook: Retirement; children?: ReactNode }) {
  const { age, year, netWorth, passiveIncome, expenses, gap } = outlook
  const covered = expenses > 0 ? passiveIncome / expenses : 1
  return (
    <section aria-labelledby="retirement" className={`${card} blend-soft`}>
      <h2 id="retirement" className="text-lg font-bold tracking-tight">Retiring at {age}, in {year}</h2>
      <p className="mt-4 text-3xl font-bold tracking-tight">{money(Math.abs(gap))}</p>
      <p className="text-muted">{gap > 0 ? 'short each month' : 'left over each month'}</p>
      {children}
      <div aria-hidden className="mt-5 h-3 overflow-hidden rounded bg-accent-soft">
        <div className="h-full rounded-r bg-own" style={{ width: `${Math.min(1, covered) * 100}%` }} />
      </div>
      <p className="mt-2 text-sm">Your investments would cover {percent(covered)} of your expenses.</p>
      <dl className="mt-5 tabular-nums">
        {[
          ['Passive income a month', passiveIncome],
          ['Expenses a month', expenses],
          ['Projected net worth', netWorth],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 border-t border-line py-2">
            <dt className="text-muted">{label}</dt>
            <dd>{money(value as number)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted">Shown in {year} ringgit. Excludes your car, home and loan instalments. Loans still owed by then are taken off your net worth.</p>
    </section>
  )
}
