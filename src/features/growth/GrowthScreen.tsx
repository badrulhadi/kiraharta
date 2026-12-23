import { ChevronDown, Info } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Records } from '../../data/db'
import { type Growth, projectGrowth } from '../../domain/growth'
import type { Profile } from '../../domain/types'
import { money, rate } from '../../format'
import { Explanation, InfoPopup } from '../../InfoPopup'
import { t } from '../../language'
import { card, primaryButton } from '../../ui'
import { GrowthChart } from './GrowthChart'

type Go = (screen: 'Assets' | 'Profile') => void

export function GrowthScreen({ records, onGo }: { records: Records; onGo: Go }) {
  const { profile, assets } = records
  const today = useMemo(() => new Date(), [])
  if (!profile) {
    return (
      <Empty title={t('Set up your profile first', 'Lengkapkan profil anda dahulu')} text={t('Your age and retirement age are needed to predict your growth.', 'Umur dan umur persaraan anda diperlukan untuk membuat unjuran.')} button={t('Set up profile', 'Lengkapkan profil')} onClick={() => onGo('Profile')} />
    )
  }
  const growth = projectGrowth(profile, assets, today)
  if (growth.investments.length === 0) {
    return (
      <Empty title={t('No investments yet', 'Belum ada pelaburan')} text={t('Add EPF, ASB or anything else you count towards retirement to see how it could grow.', 'Tambah KWSP, ASB atau apa-apa yang anda kira untuk persaraan untuk melihat pertumbuhannya.')} button={t('Go to Assets', 'Pergi ke Aset')} onClick={() => onGo('Assets')} />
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
      <h2 id="prediction" className="text-lg font-bold tracking-tight">{t('Predicted investment growth', 'Unjuran pertumbuhan pelaburan')}</h2>
      <p className="mt-4 text-3xl font-bold tracking-tight">{money(total)}</p>
      <p className="text-muted">{selected === 0 ? t('today', 'hari ini') : t(`in ${year}, at age ${age}`, `pada tahun ${year}, umur ${age}`)}</p>
      <p className="mt-1 text-sm text-muted">
        {selected === 0 ? t('What your investments are worth now.', 'Nilai pelaburan anda sekarang.') : t(`About ${money(todaysMoney)} in today’s money.`, `Kira-kira ${money(todaysMoney)} mengikut nilai wang hari ini.`)}
      </p>
      <dl className="mt-4 mb-5 max-w-md text-sm tabular-nums">
        <Part line="bg-own" label={t('Predicted value', 'Nilai unjuran')} value={total} />
        <Part line="bg-muted" label={retired ? t('Today’s savings', 'Simpanan hari ini') : t('Today’s savings plus contributions', 'Simpanan hari ini dan caruman')} value={saved} />
        <Part label={t('Added by returns', 'Hasil pulangan')} value={total - saved} />
      </dl>
      <GrowthChart points={points} selected={selected} onSelect={setPicked} />
      <p className="mt-2 text-sm text-muted">{t('Move along the graph to see each year. This is an estimate, and real returns go up and down.', 'Gerakkan jari atau tetikus pada graf untuk melihat setiap tahun. Ini anggaran, dan pulangan sebenar turun naik.')}</p>
      <InfoPopup
        title={t('How this is worked out', 'Cara ini dikira')}
        text={t('Each investment grows by its own yearly return, and the graph adds them together.', 'Setiap pelaburan berkembang mengikut pulangan tahunannya sendiri, dan graf menjumlahkan semuanya.')}
        details={<Method growth={growth} profile={profile} />}
        className="flex min-h-11 items-center gap-2 font-medium text-accent-ink hover:underline"
      >
        <Info aria-hidden size={18} /> {t('How this is worked out', 'Cara ini dikira')}
      </InfoPopup>
      <details className="group border-t border-line">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 pt-2 font-medium text-accent-ink">
          <span><span className="group-open:hidden">{t('Show', 'Tunjuk')}</span><span className="hidden group-open:inline">{t('Hide', 'Sembunyi')}</span> {t('every year', 'setiap tahun')}</span>
          <ChevronDown aria-hidden size={16} className="transition-transform group-open:rotate-180 motion-reduce:transition-none" />
        </summary>
        <table className="w-full text-right text-sm tabular-nums">
          <thead className="text-muted">
            <tr>
              <th scope="col" className="py-2 text-left font-medium">{t('Year (age)', 'Tahun (umur)')}</th>
              <th scope="col" className="py-2 font-medium">{t('Without returns', 'Tanpa pulangan')}</th>
              <th scope="col" className="py-2 font-medium">{t('Predicted', 'Unjuran')}</th>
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
  const parts: [string, string][] = [
    [t('What’s included', 'Apa yang termasuk'), t('Assets you count towards retirement. Loans aren’t taken off here.', 'Aset yang anda kira untuk persaraan. Pinjaman tidak ditolak di sini.')],
    [t('Contributions', 'Caruman'), growth.retired
      ? t('None, because you’ve reached your retirement age.', 'Tiada, kerana anda sudah mencapai umur persaraan.')
      : t(`Your monthly contributions stay the same until you retire at ${profile.retirementAge}.`, `Caruman bulanan anda kekal sama hingga anda bersara pada umur ${profile.retirementAge}.`)],
    [t('Returns', 'Pulangan'), t('Each year’s return is added and then earns returns too. You can change each rate in Assets.', 'Pulangan setiap tahun ditambah dan turut menjana pulangan. Anda boleh mengubah setiap kadar dalam Aset.')],
    [t('Today’s money', 'Nilai wang hari ini'), t(`Prices are assumed to rise ${rate(profile.inflationRate)} a year, so the same amount buys less later.`, `Harga dianggap naik ${rate(profile.inflationRate)} setahun, jadi jumlah yang sama dapat membeli lebih sedikit nanti.`)],
  ]
  return <Explanation parts={parts} />
}

function Investments({ growth }: { growth: Growth }) {
  const end = growth.points.at(-1)!
  return (
    <section aria-labelledby="by-investment" className={`${card} min-w-0`}>
      <h2 id="by-investment" className="text-lg font-bold tracking-tight">{t(`Each investment by ${end.year}`, `Setiap pelaburan menjelang ${end.year}`)}</h2>
      <ul className="mt-3 tabular-nums">
        {growth.investments.toSorted((a, b) => b.later - a.later).map((i) => (
          <li key={i.id} className="border-t border-line py-3 first:border-t-0">
            <div className="flex justify-between gap-3 font-semibold">
              <span className="min-w-0 break-words">{i.name}</span>
              <span className="whitespace-nowrap">{money(i.later)}</span>
            </div>
            <p className="text-sm text-muted">{t(`${money(i.now)} now, earning ${rate(i.annualReturn)} a year`, `${money(i.now)} sekarang, pulangan ${rate(i.annualReturn)} setahun`)}</p>
            {i.monthly > 0 && <p className="text-sm text-muted">{t(`Adding ${money(i.monthly)} a month`, `Tambah ${money(i.monthly)} sebulan`)}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
