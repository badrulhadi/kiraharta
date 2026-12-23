import { ChevronDown } from 'lucide-react'
import { money } from '../../format'
import { t } from '../../language'
import { card } from '../../ui'

interface Item { id: string; name: string; amount: number }

const total = (items: Item[]) => items.reduce((sum, item) => sum + item.amount, 0)

export function Position({ netWorth, assets, liabilities }: { netWorth: number; assets: Item[]; liabilities: Item[] }) {
  const scale = Math.max(total(assets), total(liabilities), 1)
  return (
    <div className="grid items-start gap-4 md:grid-cols-2 xl:col-span-2 xl:grid-cols-[1.3fr_1fr_1fr] xl:gap-5">
      <section aria-labelledby="net-worth" className="blend @container flex min-h-[11.625rem] flex-col justify-center rounded-2xl p-6 text-white sm:p-7 md:col-span-2 xl:col-span-1">
        <h2 id="net-worth" className="font-medium">{t('Net worth', 'Nilai bersih kekayaan')}</h2>
        <p className="mt-1 text-[min(3rem,14cqi)] leading-tight font-bold tracking-tight whitespace-nowrap">{money(netWorth)}</p>
        <p className="mt-2">{t('Assets minus liabilities', 'Aset tolak liabiliti')}</p>
      </section>
      <Side title={t('Assets', 'Aset')} items={assets} scale={scale} color="var(--own)" />
      <Side title={t('Liabilities', 'Liabiliti')} items={liabilities} scale={scale} color="var(--owe)" />
    </div>
  )
}

/** Largest item gets the full colour, smaller ones get lighter steps. */
const shade = (color: string, rank: number) =>
  `color-mix(in oklab, ${color} ${[100, 72, 50, 36][Math.min(rank, 3)]}%, var(--card))`

function Side({ title, items, scale, color }: { title: string; items: Item[]; scale: number; color: string }) {
  const sorted = items.toSorted((a, b) => b.amount - a.amount)
  return (
    <section aria-label={title} className={`${card} min-w-0`}>
      <h2 className="font-medium text-muted">{title}</h2>
      <p className="mt-1 text-2xl font-bold tracking-tight">{money(total(items))}</p>
      {/* Both cards share one scale, so the bar lengths can be compared. */}
      <div aria-hidden className="mt-3 flex h-3 gap-0.5 overflow-hidden rounded-r" style={{ width: `${(total(items) / scale) * 100}%` }}>
        {sorted.filter((item) => item.amount > 0).map((item, rank) => (
          <span key={item.id} style={{ flex: `${item.amount} 1 0`, background: shade(color, rank) }} />
        ))}
      </div>
      {items.length === 0 ? (
        <p className="mt-3 text-muted">{t('Nothing added yet', 'Belum ada apa-apa')}</p>
      ) : (
        <details className="group mt-2">
          <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-medium text-accent-ink">
            <span>
              <span className="group-open:hidden">{t('Show', 'Tunjuk')}</span>
              <span className="hidden group-open:inline">{t('Hide', 'Sembunyi')}</span> {items.length} {t(items.length === 1 ? 'item' : 'items', 'item')}
            </span>
            <ChevronDown aria-hidden size={16} className="transition-transform group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <ul tabIndex={0} aria-label={t(`${title} list`, `Senarai ${title}`)} className="-mr-4 max-h-60 pr-4 overflow-y-auto overscroll-contain tabular-nums">
            {sorted.map((item, rank) => (
              <li key={item.id} className="flex items-center gap-2.5 border-t border-line py-2">
                <span aria-hidden className="size-2.5 shrink-0 rounded-sm" style={{ background: shade(color, rank) }} />
                <span className="min-w-0 flex-1 break-words">{item.name}</span>
                <span className="whitespace-nowrap">{money(item.amount)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}
