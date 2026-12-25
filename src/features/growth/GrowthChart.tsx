import type { KeyboardEvent, PointerEvent } from 'react'
import { axisTicks, type GrowthPoint } from '../../domain/growth'
import { compactMoney, money } from '../../format'
import { t } from '../../language'

interface Props {
  points: GrowthPoint[]
  /** The saved plan, drawn for comparison while trying a change. It can end earlier or later. */
  plan?: GrowthPoint[]
  /** Index of the point being read. */
  selected: number
  onSelect: (index: number) => void
}

/** Shapes are drawn in percent and stretched, so labels stay as normal text at any width. */
export function GrowthChart({ points, plan = [], selected, onSelect }: Props) {
  const last = points.length - 1
  const longest = plan.length > points.length ? plan : points
  const end = longest.length - 1
  const ticks = axisTicks(Math.max(...[...points, ...plan].map((p) => p.total)))
  const top = ticks.at(-1)!
  const x = (i: number) => (i / end) * 100
  const y = (value: number) => 100 - (value / top) * 100
  const line = (value: (p: GrowthPoint) => number, of = points) => of.map((p, i) => `${i ? 'L' : 'M'}${x(i)} ${y(value(p))}`).join('')
  const step = Math.ceil(end / 4)
  const years = longest.map((_, i) => i).filter((i) => i === end || (i % step === 0 && end - i > step / 2))
  const point = points[selected]!

  const pick = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    onSelect(Math.min(last, Math.max(0, Math.round(((event.clientX - box.left) / box.width) * end))))
  }
  const move = (event: KeyboardEvent) => {
    const next = {
      ArrowRight: selected + 1, ArrowUp: selected + 1, ArrowLeft: selected - 1, ArrowDown: selected - 1, Home: 0, End: last,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    onSelect(Math.min(last, Math.max(0, next)))
  }

  return (
    <div className="pt-2 pr-3 pb-7 pl-16">
      <div
        role="slider"
        tabIndex={0}
        aria-label={t('Year on the graph', 'Tahun pada graf')}
        aria-valuemin={points[0]!.year}
        aria-valuemax={points[last]!.year}
        aria-valuenow={point.year}
        aria-valuetext={t(`${point.year}, age ${point.age}: ${money(point.total)}`, `${point.year}, umur ${point.age}: ${money(point.total)}`)}
        onPointerDown={pick}
        onPointerMove={pick}
        onPointerLeave={(event) => event.pointerType === 'mouse' && onSelect(last)}
        onKeyDown={move}
        className="relative h-56 cursor-crosshair touch-pan-y select-none sm:h-72"
      >
        {ticks.map((tick) => (
          <div key={tick} className={`absolute inset-x-0 border-t ${tick === 0 ? 'border-axis' : 'border-line'}`} style={{ top: `${y(tick)}%` }}>
            <span className="absolute right-full -translate-y-1/2 pr-2 text-xs whitespace-nowrap text-muted tabular-nums">{compactMoney(tick)}</span>
          </div>
        ))}
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
          <path d={`${line((p) => p.total)}L${x(last)} 100L0 100Z`} className="fill-own" fillOpacity={0.1} />
          <path d={line((p) => p.saved)} className="stroke-muted" vectorEffect="non-scaling-stroke" />
          {plan.length > 0 && <path d={line((p) => p.total, plan)} className="stroke-ink" strokeDasharray="2 5" vectorEffect="non-scaling-stroke" />}
          <path d={line((p) => p.total)} className="stroke-own" vectorEffect="non-scaling-stroke" />
        </svg>
        <div aria-hidden className="absolute inset-y-0 border-l border-axis" style={{ left: `${x(selected)}%` }} />
        <Dot left={x(selected)} top={y(point.saved)} className="bg-muted" />
        <Dot left={x(selected)} top={y(point.total)} className="bg-own" />
        {years.map((i) => (
          <span key={i} className="absolute top-full -translate-x-1/2 pt-2 text-xs text-muted tabular-nums" style={{ left: `${x(i)}%` }}>{longest[i]!.year}</span>
        ))}
      </div>
    </div>
  )
}

const Dot = ({ left, top, className }: { left: number; top: number; className: string }) => (
  <span aria-hidden className={`absolute size-2.5 -translate-1/2 rounded-full ring-2 ring-card ${className}`} style={{ left: `${left}%`, top: `${top}%` }} />
)
