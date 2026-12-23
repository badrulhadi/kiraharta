import { ChevronDown, Info } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Records } from '../../data/db'
import { type Growth, projectGrowth } from '../../domain/growth'
import type { Profile } from '../../domain/types'
import { money, rate } from '../../format'
import { InfoPopup } from '../../InfoPopup'
import { card, primaryButton } from '../../ui'
import { GrowthChart } from './GrowthChart'

type Go = (screen: 'Assets' | 'Profile') => void

export function GrowthScreen({ records, onGo }: { records: Records; onGo: Go }) {
  const { profile, assets } = records
  const today = useMemo(() => new Date(), [])
  if (!profile) {
    return (
      <Empty title="Set up your profile first" text="Your age and retirement age are needed to predict your growth." button="Set up profile" onClick={() => onGo('Profile')} />
    )
  }
  const growth = projectGrowth(profile, assets, today)
  if (growth.investments.length === 0) {
    return (
      <Empty title="No investments yet" text="Add EPF, ASB or anything else you count towards retirement to see how it could grow." button="Go to Assets" onClick={() => onGo('Assets')} />
    )
  }
  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1.65fr_1fr] xl:gap-5">
      <Prediction growth={growth} profile={profile} />
      <Investments growth={growth} />
    </div>
  )
}

function Empty({ title, text, button, onClick }: { title: string; text: string; button: string; onClick: () => void }) {
  return (
    <section className={card}>
      <h2 className="text-lg font-bold tracking-tight">{title}</h2>
      <p className="mt-1 mb-4 max-w-prose text-muted">{text}</p>
      <button type="button" className={primaryButton} onClick={onClick}>{button}</button>
    </section>
  )
}

function Prediction({ growth, profile }: { growth: Growth; profile: Profile }) {
  const { points, retired } = growth
  const last = points.length - 1
  const [picked, setPicked] = useState(last)
  const selected = Math.min(picked, last)
  const { year, age, saved, total } = points[selected]!
  const todaysMoney = total / (1 + profile.inflationRate) ** selected

  return (
    <section aria-labelledby="prediction" className={`${card} min-w-0`}>
      <h2 id="prediction" className="text-lg font-bold tracking-tight">Predicted investment growth</h2>
      <p className="mt-4 text-3xl font-bold tracking-tight">{money(total)}</p>
      <p className="text-muted">{selected === 0 ? 'today' : `in ${year}, at age ${age}`}</p>
      <p className="mt-1 text-sm text-muted">
        {selected === 0 ? 'What your investments are worth now.' : `About ${money(todaysMoney)} in today’s money.`}
      </p>
      <dl className="mt-4 mb-5 max-w-md text-sm tabular-nums">
        <Part line="bg-own" label="Predicted value" value={total} />
        <Part line="bg-muted" label={retired ? 'Today’s savings' : 'Today’s savings plus contributions'} value={saved} />
        <Part label="Added by returns" value={total - saved} />
      </dl>
      <GrowthChart points={points} selected={selected} onSelect={setPicked} />
      <p className="mt-2 text-sm text-muted">Move along the graph to see each year. This is an estimate, and real returns go up and down.</p>
      <InfoPopup
        title="How this is worked out"
        text="Each investment grows by its own yearly return, and the graph adds them together."
        details={<Method growth={growth} profile={profile} />}
        className="flex min-h-11 items-center gap-2 font-medium text-accent-ink hover:underline"
      >
        <Info aria-hidden size={18} /> How this is worked out
      </InfoPopup>
      <details className="group border-t border-line">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 pt-2 font-medium text-accent-ink">
          <span><span className="group-open:hidden">Show</span><span className="hidden group-open:inline">Hide</span> every year</span>
          <ChevronDown aria-hidden size={16} className="transition-transform group-open:rotate-180 motion-reduce:transition-none" />
        </summary>
        <table className="w-full text-right text-sm tabular-nums">
          <thead className="text-muted">
            <tr>
              <th scope="col" className="py-2 text-left font-medium">Year (age)</th>
              <th scope="col" className="py-2 font-medium">Without returns</th>
              <th scope="col" className="py-2 font-medium">Predicted</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.year} className="border-t border-line">
                <th scope="row" className="py-2 text-left font-normal">{p.year} ({p.age})</th>
                <td>{money(p.saved)}</td>
                <td>{money(p.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}

function Part({ line, label, value }: { line?: string; label: string; value: number }) {
  return (
    <div className="flex items-center gap-2.5 py-1">
      <span aria-hidden className={`h-0.5 w-4 shrink-0 rounded-full ${line ?? ''}`} />
      <dt className="min-w-0 flex-1 text-muted">{label}</dt>
      <dd className="font-semibold whitespace-nowrap">{money(value)}</dd>
    </div>
  )
}

function Method({ growth, profile }: { growth: Growth; profile: Profile }) {
  const parts = [
    ['What’s included', 'Assets you count towards retirement. Loans aren’t taken off here.'],
    ['Contributions', growth.retired
      ? 'None, because you’ve reached your retirement age.'
      : `Your monthly contributions stay the same until you retire at ${profile.retirementAge}.`],
    ['Returns', 'Each year’s return is added and then earns returns too. You can change each rate in Assets.'],
    ['Today’s money', `Prices are assumed to rise ${rate(profile.inflationRate)} a year, so the same amount buys less later.`],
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

function Investments({ growth }: { growth: Growth }) {
  const end = growth.points.at(-1)!
  return (
    <section aria-labelledby="by-investment" className={`${card} min-w-0`}>
      <h2 id="by-investment" className="text-lg font-bold tracking-tight">Each investment by {end.year}</h2>
      <ul className="mt-3 tabular-nums">
        {growth.investments.toSorted((a, b) => b.later - a.later).map((i) => (
          <li key={i.id} className="border-t border-line py-3 first:border-t-0">
            <div className="flex justify-between gap-3 font-semibold">
              <span className="min-w-0 break-words">{i.name}</span>
              <span className="whitespace-nowrap">{money(i.later)}</span>
            </div>
            <p className="text-sm text-muted">{money(i.now)} now, earning {rate(i.annualReturn)} a year</p>
            {i.monthly > 0 && <p className="text-sm text-muted">Adding {money(i.monthly)} a month</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
