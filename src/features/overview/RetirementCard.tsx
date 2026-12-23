import { Info } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Retirement } from '../../domain/finance'
import type { Profile } from '../../domain/types'
import { money, percent, rate } from '../../format'
import { Explanation, InfoPopup } from '../../InfoPopup'
import { t } from '../../language'
import { card } from '../../ui'

interface Props {
  outlook: Retirement
  profile: Profile
  /** The main figure: passive income, or how far it falls short of expenses. */
  lead: 'income' | 'gap'
  children?: ReactNode
}

export function RetirementCard({ outlook, profile, lead, children }: Props) {
  const { age, year, netWorth, passiveIncome, expenses, gap } = outlook
  const covered = expenses > 0 ? passiveIncome / expenses : 1
  const income = lead === 'income'
  const rows: [string, number][] = [
    income ? [t('Expenses a month', 'Perbelanjaan sebulan'), expenses] : [t('Passive income a month', 'Pendapatan pasif sebulan'), passiveIncome],
    income ? [gap > 0 ? t('Short each month', 'Kurang setiap bulan') : t('Left over each month', 'Lebih setiap bulan'), Math.abs(gap)] : [t('Expenses a month', 'Perbelanjaan sebulan'), expenses],
    [t('Projected net worth', 'Unjuran nilai bersih kekayaan'), netWorth],
  ]
  return (
    <section aria-labelledby="retirement" className={`${card} blend-soft`}>
      <h2 id="retirement" className="text-lg font-bold tracking-tight">{t(`Retiring at ${age}, in ${year}`, `Bersara pada umur ${age}, tahun ${year}`)}</h2>
      <p className="mt-4 text-3xl font-bold tracking-tight">{money(income ? passiveIncome : Math.abs(gap))}</p>
      <p className="text-muted">{income ? t('passive income a month', 'pendapatan pasif sebulan') : gap > 0 ? t('short each month', 'kurang setiap bulan') : t('left over each month', 'lebih setiap bulan')}</p>
      {children}
      <div aria-hidden className="mt-5 h-3 overflow-hidden rounded bg-accent-soft">
        <div className="h-full rounded-r bg-own" style={{ width: `${Math.min(1, covered) * 100}%` }} />
      </div>
      <p className="mt-2 text-sm">{t(`Your investments would cover ${percent(covered)} of your expenses.`, `Pelaburan anda boleh menanggung ${percent(covered)} perbelanjaan anda.`)}</p>
      <dl className="mt-5 tabular-nums">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 border-t border-line py-2">
            <dt className="text-muted">{label}</dt>
            <dd className="whitespace-nowrap">{money(value)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted">{outlook.years > 0 ? t(`An estimate in ${year} prices, not today’s.`, `Anggaran mengikut harga tahun ${year}, bukan harga hari ini.`) : t('An estimate in today’s prices.', 'Anggaran mengikut harga hari ini.')}</p>
      <InfoPopup
        title={t('How this is worked out', 'Cara ini dikira')}
        text={t('An estimate from your assets, loans and profile.', 'Anggaran daripada aset, pinjaman dan profil anda.')}
        details={<Method outlook={outlook} profile={profile} />}
        className="-mb-2 flex min-h-11 items-center gap-2 font-medium text-accent-ink hover:underline"
      >
        <Info aria-hidden size={18} /> {t('How this is worked out', 'Cara ini dikira')}
      </InfoPopup>
    </section>
  )
}

function Method({ outlook, profile }: { outlook: Retirement; profile: Profile }) {
  const { age, year, years, netWorth, passiveIncome } = outlook
  const todaysMoney = passiveIncome / (1 + profile.inflationRate) ** years
  const parts: [string, string][] = [
    [t('Passive income', 'Pendapatan pasif'), netWorth > 0
      ? t(`${money(netWorth)} projected net worth × ${rate(profile.passiveIncomeRate)} a year ÷ 12 months.`, `Unjuran nilai bersih kekayaan ${money(netWorth)} × ${rate(profile.passiveIncomeRate)} setahun ÷ 12 bulan.`)
      : t('None, because your projected net worth isn’t above zero.', 'Tiada, kerana unjuran nilai bersih kekayaan anda tidak melebihi sifar.')],
    [t('Projected net worth', 'Unjuran nilai bersih kekayaan'), t(`Assets you count towards retirement, with their growth and contributions until ${age}. Your car and property aren’t included. Any loans you still owe then are taken off.`, `Aset yang anda kira untuk persaraan, termasuk pertumbuhan dan caruman hingga umur ${age}. Kereta dan hartanah tidak termasuk. Pinjaman yang masih belum selesai pada masa itu ditolak.`)],
    [t('Expenses', 'Perbelanjaan'), years > 0
      ? t(`Your monthly expenses, rising ${rate(profile.inflationRate)} a year with inflation.`, `Perbelanjaan bulanan anda, naik ${rate(profile.inflationRate)} setahun mengikut inflasi.`)
      : t('Your monthly expenses.', 'Perbelanjaan bulanan anda.')],
    ...(years > 0 && passiveIncome > 0
      ? [[t(`Why ${year} prices?`, `Kenapa harga tahun ${year}?`), t(`Things will cost more by then. ${money(passiveIncome)} in ${year} would buy about what ${money(todaysMoney)} buys today.`, `Harga barang akan lebih mahal pada masa itu. Nilai ${money(passiveIncome)} pada tahun ${year} lebih kurang sama dengan ${money(todaysMoney)} hari ini.`)] satisfies [string, string]]
      : []),
  ]
  return <Explanation parts={parts} />
}
