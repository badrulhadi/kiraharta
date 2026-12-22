import { ChevronRight, Plus } from 'lucide-react'
import { useState } from 'react'
import { monthlyContribution } from '../../domain/finance'
import type { Asset, Profile } from '../../domain/types'
import { money, rate } from '../../format'
import { card, primaryButton } from '../../ui'
import { AssetDialog } from './AssetDialog'

const total = (assets: Asset[]) => assets.reduce((sum, a) => sum + a.balance, 0)

export function AssetsScreen({ assets, profile }: { assets: Asset[]; profile: Profile | null }) {
  const [editing, setEditing] = useState<Asset | 'new' | null>(null)
  const sorted = assets.toSorted((a, b) => b.balance - a.balance)

  return (
    <>
      <section aria-label="Total assets" className={`${card} blend-soft flex flex-wrap items-center justify-between gap-4`}>
        <div>
          <h2 className="font-medium text-muted">Total assets</h2>
          <p className="mt-1 text-4xl font-bold tracking-tight">{money(total(assets))}</p>
        </div>
        <button type="button" className={primaryButton} onClick={() => setEditing('new')}>
          <Plus aria-hidden size={18} /> Add asset
        </button>
      </section>

      {assets.length === 0 ? (
        <div className={`${card} mt-4 xl:mt-5`}>
          <h2 className="text-lg font-bold tracking-tight">No assets yet</h2>
          <p className="mt-1 max-w-prose text-muted">Start with EPF or your main savings account. Then update the balances about once a month.</p>
        </div>
      ) : (
        <div className="mt-4 grid items-start gap-4 lg:grid-cols-2 xl:mt-5 xl:gap-5">
          <Group title="Liquid" hint="Money you can reach within days" assets={sorted.filter((a) => a.liquid)} profile={profile} onEdit={setEditing} />
          <Group title="Non-liquid" hint="Locked away, or slow to sell" assets={sorted.filter((a) => !a.liquid)} profile={profile} onEdit={setEditing} />
        </div>
      )}
      <p className="mt-5 text-sm text-muted">Saved in this browser only. You can back up from Profile.</p>

      {editing && (
        <AssetDialog asset={editing === 'new' ? null : editing} profile={profile} onClose={() => setEditing(null)} />
      )}
    </>
  )
}

interface GroupProps { title: string; hint: string; assets: Asset[]; profile: Profile | null; onEdit: (asset: Asset) => void }

function Group({ title, hint, assets, profile, onEdit }: GroupProps) {
  return (
    <section aria-label={title} className={`${card} min-w-0`}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight">{title}</h2>
        <p className="text-lg font-bold tracking-tight">{money(total(assets))}</p>
      </div>
      <p className="text-sm text-muted">{hint}</p>
      {assets.length === 0 ? (
        <p className="mt-4 border-t border-line pt-4 text-muted">Nothing here yet</p>
      ) : (
        <ul className="mt-3">
          {assets.map((asset) => (
            <li key={asset.id} className="border-t border-line">
              <button type="button" onClick={() => onEdit(asset)} className="-mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center gap-3 rounded-lg px-2 py-3 text-left hover:bg-page">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold break-words">{asset.name}</span>
                  <span className="block text-sm text-muted">{describe(asset, profile)}</span>
                </span>
                <span className="whitespace-nowrap tabular-nums">{money(asset.balance)}</span>
                <ChevronRight aria-hidden size={16} className="shrink-0 text-muted" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function describe(asset: Asset, profile: Profile | null) {
  if (!asset.investment) return 'Not counted towards retirement'
  if (asset.monthlyContribution === 'epf' && !profile) return `${rate(asset.annualReturn)} a year, contribution needs your salary`
  const monthly = profile ? monthlyContribution(asset, profile) : Number(asset.monthlyContribution)
  return `${rate(asset.annualReturn)} a year${monthly > 0 ? `, adding ${money(monthly)} a month` : ''}`
}
