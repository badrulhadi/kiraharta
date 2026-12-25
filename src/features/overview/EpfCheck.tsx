import { CircleCheck, Info, TriangleAlert } from 'lucide-react'
import { useMemo, useState } from 'react'
import { epfBasicSavings } from '../../data/suggestions'
import type { Asset, Profile } from '../../domain/types'
import { money } from '../../format'
import { Explanation, InfoPopup } from '../../InfoPopup'
import { t } from '../../language'
import { card, plainButton } from '../../ui'
import { AssetDialog } from '../assets/AssetDialog'
import { isEpf } from '../assets/assetForm'
import { barShares, epfRetirement, epfTarget } from './epfTarget'

/** Compares Akaun Persaraan with EPF's Basic Savings. Separate from the health scores, which have their own scale. */
export function EpfCheck({ assets, profile, today }: { assets: Asset[]; profile: Profile; today: Date }) {
  const [adding, setAdding] = useState(false)
  // The largest, in case there are several.
  const epf = useMemo(() => assets.filter((asset) => isEpf(asset.name)).toSorted((a, b) => b.balance - a.balance)[0], [assets])
  const target = epfTarget(profile, today)
  if (!epf || !target) return null
  const saved = epfRetirement(assets)

  return (
    <section aria-labelledby="epf-check" className={card}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="epf-check" className="text-lg font-bold tracking-tight">{t('EPF savings check', 'Semakan simpanan KWSP')}</h2>
        {saved !== null && <p className="text-sm whitespace-nowrap text-muted">{t('EPF', 'KWSP')} {epfBasicSavings.year}</p>}
      </div>
      {saved === null ? (
        <>
          <p className="mt-1 mb-4 max-w-prose text-muted">{t('See how you compare with the minimum EPF suggests for your age. You only need your Akaun Persaraan balance.', 'Bandingkan simpanan anda dengan jumlah minimum yang disarankan KWSP untuk umur anda. Anda hanya perlukan baki Akaun Persaraan.')}</p>
          <button type="button" className={plainButton} onClick={() => setAdding(true)}>{t('Add balance', 'Masukkan baki')}</button>
        </>
      ) : (
        <Result saved={saved} {...target} />
      )}
      {adding && <AssetDialog asset={epf} profile={profile} start="epfRetirement" onClose={() => setAdding(false)} />}
    </section>
  )
}

/** The target's line on the bar, and beside its label. The ring keeps it visible over the filled part. */
const marker = 'w-1 rounded-full bg-ink ring-2 ring-card'

function Result({ saved, age, amount }: { saved: number; age: number; amount: number }) {
  // Whole ringgit, as shown, so it never says "RM 0 below".
  const ahead = Math.round(saved - amount)
  const below = ahead < 0
  const Icon = below ? TriangleAlert : CircleCheck
  const gap = money(Math.abs(ahead))
  const bar = barShares(saved, amount)
  return (
    <>
      <p className={`mt-3 inline-flex items-center gap-2 rounded-full py-1.5 pr-4 pl-2.5 text-xl font-bold tracking-tight ${below ? 'bg-warning/20' : 'bg-good/15'}`}>
        <Icon aria-hidden size={22} className={below ? 'text-warning' : 'text-good'} />
        {below ? t('Below target', 'Bawah sasaran') : ahead > 0 ? t('Above target', 'Melebihi sasaran') : t('On target', 'Capai sasaran')}
      </p>
      <p className="mt-3">
        {below
          ? t(`You’re ${gap} below the Basic Savings target for your age.`, `Simpanan anda kurang ${gap} daripada sasaran Simpanan Asas untuk umur anda.`)
          : ahead > 0
            ? t(`You’re ${gap} ahead of the Basic Savings target for your age.`, `Simpanan anda ${gap} lebih daripada sasaran Simpanan Asas untuk umur anda.`)
            : t('You’ve reached the Basic Savings target for your age.', 'Anda telah mencapai sasaran Simpanan Asas untuk umur anda.')}
      </p>
      <div aria-hidden className="relative mt-5 h-3 rounded-full bg-accent-soft">
        <div className="h-full rounded-full bg-own" style={{ width: `${bar.saved * 100}%` }} />
        <span className={`${marker} absolute -top-1.5 h-6 -translate-x-1/2`} style={{ left: `${bar.target * 100}%` }} />
      </div>
      <dl className="mt-4 grid grid-cols-2 items-end gap-2">
        <div>
          <dt className="text-sm text-muted">Akaun Persaraan</dt>
          <dd className="text-lg font-bold tracking-tight whitespace-nowrap">{money(saved)}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1.5 text-sm text-muted"><span aria-hidden className={`${marker} h-3.5`} />{t(`Target at age ${age}`, `Sasaran umur ${age}`)}</dt>
          <dd className="text-lg font-bold tracking-tight whitespace-nowrap">{money(amount)}</dd>
        </div>
      </dl>
      <InfoPopup
        title={t('About this check', 'Tentang semakan ini')}
        text={t('Basic Savings is the least EPF suggests having at each age, to cover basic needs in retirement.', 'Simpanan Asas ialah jumlah minimum yang disarankan KWSP pada setiap umur, untuk menampung keperluan asas semasa bersara.')}
        details={
          <Explanation
            parts={[
              [t('It’s a guide, not a rule', 'Panduan, bukan peraturan'), t('Being below it has no penalty. A comfortable retirement needs more.', 'Tiada penalti jika simpanan anda kurang. Persaraan yang selesa memerlukan lebih banyak.')],
              [t('Only Akaun Persaraan counts', 'Hanya Akaun Persaraan dikira'), t('EPF’s target leaves out Akaun Sejahtera and Akaun Fleksibel.', 'Sasaran KWSP tidak termasuk Akaun Sejahtera dan Akaun Fleksibel.')],
            ]}
          />
        }
        note={t(`Uses EPF’s ${epfBasicSavings.year} table. EPF plans to raise it every January until 2030.`, `Menggunakan jadual KWSP ${epfBasicSavings.year}. KWSP merancang untuk menaikkannya setiap Januari hingga 2030.`)}
        className="mt-2 -mb-2 flex min-h-11 items-center gap-2 font-medium text-accent-ink hover:underline"
      >
        <Info aria-hidden size={18} /> {t('About this check', 'Tentang semakan ini')}
      </InfoPopup>
    </>
  )
}
