import { ChevronRight, Plus } from 'lucide-react'
import { useState } from 'react'
import { monthlyContribution } from '../../domain/finance'
import type { Asset, Profile } from '../../domain/types'
import { money, rate } from '../../format'
import { t } from '../../language'
import { card, primaryButton } from '../../ui'
import { AssetDialog } from './AssetDialog'

const total = (assets: Asset[]) => assets.reduce((sum, a) => sum + a.balance, 0)

export function AssetsScreen({ assets, profile }: { assets: Asset[]; profile: Profile | null }) {
  const [editing, setEditing] = useState<Asset | 'new' | null>(null)
  const sorted = assets.toSorted((a, b) => b.balance - a.balance)

  return (
    <>
      <section aria-label={t('Total assets', 'Jumlah aset')} className={`${card} blend-soft flex flex-wrap items-center justify-between gap-4`}>
        <div>
          <h2 className="font-medium text-muted">{t('Total assets', 'Jumlah aset')}</h2>
          <p className="mt-1 text-4xl font-bold tracking-tight">{money(total(assets))}</p>
        </div>
        <button type="button" className={primaryButton} onClick={() => setEditing('new')}>
          <Plus aria-hidden size={18} /> {t('Add asset', 'Tambah aset')}
        </button>
      </section>

      {assets.length === 0 ? (
        <div className={`${card} mt-4 xl:mt-5`}>
          <h2 className="text-lg font-bold tracking-tight">{t('No assets yet', 'Belum ada aset')}</h2>
          <p className="mt-1 max-w-prose text-muted">{t('Start with EPF or your main savings account. Then update the balances about once a month.', 'Mulakan dengan KWSP atau akaun simpanan utama anda. Kemudian kemas kini baki kira-kira sebulan sekali.')}</p>
        </div>
      ) : (
        <div className="mt-4 grid items-start gap-4 lg:grid-cols-2 xl:mt-5 xl:gap-5">
          <Group title={t('Liquid', 'Cair')} hint={t('Money you can reach within days', 'Wang yang boleh dicapai dalam beberapa hari')} assets={sorted.filter((a) => a.liquid)} profile={profile} onEdit={setEditing} />
          <Group title={t('Non-liquid', 'Tidak cair')} hint={t('Locked away, or slow to sell', 'Terkunci, atau lambat untuk dijual')} assets={sorted.filter((a) => !a.liquid)} profile={profile} onEdit={setEditing} />
        </div>
      )}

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
        <p className="mt-4 border-t border-line pt-4 text-muted">{t('Nothing here yet', 'Belum ada apa-apa di sini')}</p>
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
  if (!asset.investment) return t('Not counted towards retirement', 'Tidak dikira untuk persaraan')
  if (asset.monthlyContribution === 'epf' && !profile) return t(`${rate(asset.annualReturn)} a year, contribution needs your salary`, `${rate(asset.annualReturn)} setahun, caruman memerlukan gaji anda`)
  const monthly = profile ? monthlyContribution(asset, profile) : Number(asset.monthlyContribution)
  const yearly = rate(asset.annualReturn)
  return monthly > 0
    ? t(`${yearly} a year, adding ${money(monthly)} a month`, `${yearly} setahun, tambah ${money(monthly)} sebulan`)
    : t(`${yearly} a year`, `${yearly} setahun`)
}
