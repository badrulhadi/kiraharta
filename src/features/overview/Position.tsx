import { ChevronDown } from 'lucide-react'
import { money } from '../../format'
import { t } from '../../language'

interface Item { id: string; name: string; amount: number }

const total = (items: Item[]) => items.reduce((sum, item) => sum + item.amount, 0)

/** Net worth, with the assets and liabilities behind it. Their totals always show, and their lists open. */
export function Position({ netWorth, assets, liabilities }: { netWorth: number; assets: Item[]; liabilities: Item[] }) {
  const scale = Math.max(total(assets), total(liabilities), 1)
  return (
    <section aria-labelledby="net-worth" className="grid min-w-0 overflow-hidden rounded-2xl border border-line bg-card md:grid-cols-2 xl:col-span-2">
      {/* Starts from the top on wide screens, so the figure stays put when a list opens beside it. */}
      <div className="blend @container p-6 text-white sm:p-7 md:pt-9">
        <h2 id="net-worth" className="font-medium">{t('Net worth', 'Nilai bersih kekayaan')}</h2>
        <p className="mt-1 text-[min(3rem,14cqi)] leading-tight font-bold tracking-tight whitespace-nowrap">{money(netWorth)}</p>
        <p className="mt-2">{t('Assets minus liabilities', 'Aset tolak liabiliti')}</p>
      </div>
      <div className="min-w-0 divide-y divide-line px-5 sm:px-6">
        <Side title={t('Assets', 'Aset')} items={assets} scale={scale} color="var(--own)" />
        <Side title={t('Liabilities', 'Liabiliti')} items={liabilities} scale={scale} color="var(--owe)" />
      </div>
    </section>
  )
}

/** Largest item gets the full colour, smaller ones get lighter steps. */
const shade = (color: string, rank: number) =>
  `color-mix(in oklab, ${color} ${[100, 72, 50, 36][Math.min(rank, 3)]}%, var(--card))`

function Side({ title, items, scale, color }: { title: string; items: Item[]; scale: number; color: string }) {
  const sorted = items.toSorted((a, b) => b.amount - a.amount)
  const heading = (
    <span className="flex items-center justify-between gap-3">
      <span className="font-medium">{title}</span>
      <span className="ml-auto text-xl font-bold tracking-tight whitespace-nowrap">{money(total(items))}</span>
      {/* Keeps its space when there is nothing to open, so both totals line up. */}
      <ChevronDown aria-hidden size={18} className={`shrink-0 text-muted transition-transform group-open:rotate-180 motion-reduce:transition-none ${items.length ? '' : 'invisible'}`} />
    </span>
  )
  if (items.length === 0) {
    return (
      <div className="py-5">
        {heading}
        <p className="mt-1 text-sm text-muted">{t('Nothing added yet', 'Belum ada apa-apa')}</p>
      </div>
    )
  }
  return (
    <details className="group">
      <summary className="block cursor-pointer py-5 [&::-webkit-details-marker]:hidden">
        {heading}
        {/* Both sides share one scale, so the bar lengths can be compared. */}
        <span aria-hidden className="mt-3 flex h-2 gap-0.5 overflow-hidden rounded-r" style={{ width: `${(total(items) / scale) * 100}%` }}>
          {sorted.filter((item) => item.amount > 0).map((item, rank) => (
            <span key={item.id} style={{ flex: `${item.amount} 1 0`, background: shade(color, rank) }} />
          ))}
        </span>
      </summary>
      <ul tabIndex={0} aria-label={t(`${title} list`, `Senarai ${title}`)} className="-mr-4 mb-4 max-h-60 overflow-y-auto overscroll-contain pr-4 tabular-nums">
        {sorted.map((item, rank) => (
          <li key={item.id} className="flex items-center gap-2.5 border-t border-line py-2">
            <span aria-hidden className="size-2.5 shrink-0 rounded-sm" style={{ background: shade(color, rank) }} />
            <span className="min-w-0 flex-1 break-words">{item.name}</span>
            <span className="whitespace-nowrap">{money(item.amount)}</span>
          </li>
        ))}
      </ul>
    </details>
  )
}
