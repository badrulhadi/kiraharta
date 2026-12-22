import { ChevronDown, CircleAlert, CircleCheck, CircleHelp, Crown, TriangleAlert } from 'lucide-react'
import { LEVELS, type Level, type Metric } from '../../domain/health'
import { percent } from '../../format'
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
  return unit === 'months' ? `${value.toFixed(1)} months` : `${value.toFixed(1)}x salary`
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
      <ul>
        {metrics.map((m) => <Row key={m.id} metric={m} />)}
      </ul>
    </section>
  )
}

function Row({ metric }: { metric: Metric }) {
  const look = metric.level && looks[metric.level]
  const Icon = look ? look.icon : CircleHelp
  const reached = metric.level ? LEVELS.indexOf(metric.level) : -1
  return (
    <li className="border-t border-line first:border-t-0">
      <details className="group">
        <summary className="grid cursor-pointer grid-cols-[1fr_auto_1rem] items-center gap-x-3 gap-y-2 py-3.5 sm:grid-cols-[1fr_6rem_5.5rem_6rem_1rem]">
          <span className="font-semibold">{metric.name}</span>
          <span className="text-right tabular-nums">{show(metric)}</span>
          <ChevronDown aria-hidden size={16} className="text-muted transition-transform group-open:rotate-180 motion-reduce:transition-none sm:order-last" />
          <span aria-hidden className="grid grid-cols-4 gap-0.5">
            {LEVELS.map((level, i) => (
              <span key={level} className={`h-1.5 rounded-full ${look && i <= reached ? look.fill : 'bg-line'}`} />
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
        </div>
      </details>
    </li>
  )
}
