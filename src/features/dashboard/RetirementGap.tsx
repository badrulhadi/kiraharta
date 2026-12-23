import { Info } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Retirement } from '../../domain/finance'
import type { Profile } from '../../domain/types'
import { money, percent, rate } from '../../format'
import { InfoPopup } from '../../InfoPopup'
import { card } from '../../ui'

interface Props {
  outlook: Retirement
  profile: Profile
  /** The main figure: passive income, or how far it falls short of expenses. */
  lead: 'income' | 'gap'
  children?: ReactNode
}

export function RetirementGap({ outlook, profile, lead, children }: Props) {
  const { age, year, netWorth, passiveIncome, expenses, gap } = outlook
  const covered = expenses > 0 ? passiveIncome / expenses : 1
  const income = lead === 'income'
  const rows: [string, number][] = [
    income ? ['Expenses a month', expenses] : ['Passive income a month', passiveIncome],
    income ? [gap > 0 ? 'Short each month' : 'Left over each month', Math.abs(gap)] : ['Expenses a month', expenses],
    ['Projected net worth', netWorth],
  ]
  return (
    <section aria-labelledby="retirement" className={`${card} blend-soft`}>
      <h2 id="retirement" className="text-lg font-bold tracking-tight">Retiring at {age}, in {year}</h2>
      <p className="mt-4 text-3xl font-bold tracking-tight">{money(income ? passiveIncome : Math.abs(gap))}</p>
      <p className="text-muted">{income ? 'passive income a month' : gap > 0 ? 'short each month' : 'left over each month'}</p>
      {children}
      <div aria-hidden className="mt-5 h-3 overflow-hidden rounded bg-accent-soft">
        <div className="h-full rounded-r bg-own" style={{ width: `${Math.min(1, covered) * 100}%` }} />
      </div>
      <p className="mt-2 text-sm">Your investments would cover {percent(covered)} of your expenses.</p>
      <dl className="mt-5 tabular-nums">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 border-t border-line py-2">
            <dt className="text-muted">{label}</dt>
            <dd>{money(value)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted">{outlook.years > 0 ? `An estimate in ${year} prices, not today’s.` : 'An estimate in today’s prices.'}</p>
      <InfoPopup
        title="How this is worked out"
        text="An estimate from your assets, loans and profile."
        details={<Method outlook={outlook} profile={profile} />}
        className="-mb-2 flex min-h-11 items-center gap-2 font-medium text-accent-ink hover:underline"
      >
        <Info aria-hidden size={18} /> How this is worked out
      </InfoPopup>
    </section>
  )
}

function Method({ outlook, profile }: { outlook: Retirement; profile: Profile }) {
  const { age, year, years, netWorth, passiveIncome } = outlook
  const todaysMoney = passiveIncome / (1 + profile.inflationRate) ** years
  const parts = [
    ['Passive income', netWorth > 0
      ? `${money(netWorth)} projected net worth × ${rate(profile.passiveIncomeRate)} a year ÷ 12 months.`
      : 'None, because your projected net worth isn’t above zero.'],
    ['Projected net worth', `Assets you count towards retirement, with their growth and contributions until ${age}. Your car and property aren’t included. Any loans you still owe then are taken off.`],
    ['Expenses', `Your monthly expenses${years > 0 ? `, rising ${rate(profile.inflationRate)} a year with inflation` : ''}.`],
    ...(years > 0 && passiveIncome > 0
      ? [[`Why ${year} prices?`, `Things will cost more by then. ${money(passiveIncome)} in ${year} would buy about what ${money(todaysMoney)} buys today.`]]
      : []),
  ]
  return (
    <dl>
      {parts.map(([term, text]) => (
        <div key={term} className="mt-4">
          <dt className="font-semibold">{term}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  )
}
