import { ChevronDown, CircleAlert, CircleCheck, CircleHelp, Crown, Info, TriangleAlert } from 'lucide-react'
import { GROUPS, LEVELS, type Level, type Metric } from '../../domain/health'
import { percent } from '../../format'
import { InfoPopup } from '../../InfoPopup'
import { card } from '../../ui'

const looks = {
  Weak: { icon: CircleAlert, text: 'text-critical', fill: 'bg-critical' },
  Fair: { icon: TriangleAlert, text: 'text-warning', fill: 'bg-warning' },
  Strong: { icon: CircleCheck, text: 'text-good', fill: 'bg-good' },
  Excellent: { icon: Crown, text: 'text-good', fill: 'bg-good' },
} satisfies Record<Level, object>

function show({ value, unit }: Metric) {
  if (value === null) return 'No score'
  if (unit === 'percent') return percent(value)
  const rounded = Number(value.toFixed(1)) // 4, not 4.0
  return unit === 'months' ? `${rounded} ${rounded === 1 ? 'month' : 'months'}` : `${rounded}x salary`
}

export function Health({ metrics }: { metrics: Metric[] }) {
  const healthy = metrics.filter((m) => m.level === 'Strong' || m.level === 'Excellent').length
  const scored = metrics.filter((m) => m.level !== null).length
  return (
    <section aria-labelledby="health" className={`${card} min-w-0`}>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id="health" className="text-lg font-bold tracking-tight">Financial health</h2>
        <p className="text-muted">{healthy} of {scored} strong or better</p>
      </div>
      {GROUPS.map((group) => (
        <div key={group} className="mt-5 first-of-type:mt-3">
          <h3 id={`health-${group}`} className="border-b border-axis pb-2 text-sm font-semibold text-muted">{group}</h3>
          <ul aria-labelledby={`health-${group}`}>
            {metrics.filter((m) => m.group === group).map((m) => <Row key={m.id} metric={m} />)}
          </ul>
        </div>
      ))}
    </section>
  )
}

function Row({ metric }: { metric: Metric }) {
  const look = metric.level && looks[metric.level]
  const Icon = look ? look.icon : CircleHelp
  // One bar for each grade this score can reach, so the top grade fills them all.
  const levels = LEVELS.filter((level) => metric.grades.some((g) => g.level === level))
  const reached = metric.level ? levels.indexOf(metric.level) : -1
  return (
    <li className="border-t border-line first:border-t-0">
      <details className="group">
        <summary className="grid cursor-pointer grid-cols-[1fr_auto_1rem] items-center gap-x-3 gap-y-2 py-3.5 sm:grid-cols-[1fr_6rem_5.5rem_6rem_1rem]">
          <span className="font-semibold">{metric.name}</span>
          <span className="text-right tabular-nums">{show(metric)}</span>
          <ChevronDown aria-hidden size={16} className="text-muted transition-transform group-open:rotate-180 motion-reduce:transition-none sm:order-last" />
          <span aria-hidden className="flex gap-0.5">
            {levels.map((level, i) => (
              <span key={level} className={`h-1.5 flex-1 rounded-full ${look && i <= reached ? look.fill : 'bg-line'}`} />
            ))}
          </span>
          <span className="flex w-24 items-center gap-1.5 text-sm font-medium">
            <Icon aria-hidden size={16} className={look ? look.text : 'text-muted'} />
            {metric.level ?? 'No data'}
          </span>
        </summary>
        <div className="max-w-prose pb-4 text-muted">
          <p>{metric.question}</p>
          <p className="mt-1 text-ink">{metric.advice}</p>
          <InfoPopup
            title={metric.name}
            text={metric.question}
            details={<Scoring metric={metric} />}
            className="-mb-2 flex min-h-11 items-center gap-2 font-medium text-accent-ink hover:underline"
          >
            <Info aria-hidden size={18} /> How this is scored
          </InfoPopup>
        </div>
      </details>
    </li>
  )
}

function Scoring({ metric }: { metric: Metric }) {
  return (
    <>
      <h4 className="mt-4 font-semibold">Standard term</h4>
      <p>{metric.term}</p>
      <h4 className="mt-4 font-semibold">Formula</h4>
      <p>{metric.formula}</p>
      {metric.working && <p className="mt-1 text-sm text-muted tabular-nums">Yours: {metric.working} = {show(metric)}</p>}
      <h4 className="mt-4 font-semibold">Grades{metric.gradesFor && ` for ${metric.gradesFor}`}</h4>
      <ul className="mt-1">
        {metric.grades.map(({ level, range }) => {
          const { icon: Icon, text } = looks[level]
          const yours = level === metric.level
          return (
            <li key={level} className={`-mx-2 flex items-start gap-2 rounded-lg px-2 py-1.5 ${yours ? 'bg-accent-soft font-semibold text-accent-ink' : ''}`}>
              <Icon aria-hidden size={16} className={`mt-1 shrink-0 ${text}`} />
              <span className="w-20 shrink-0">{level}</span>
              <span className="min-w-0">{range}{yours && <span className="block text-sm font-medium">Your grade</span>}</span>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-sm text-muted">These grades are general guides, not official limits.</p>
    </>
  )
}
