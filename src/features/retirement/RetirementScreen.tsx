import { ChevronRight, RotateCcw } from 'lucide-react'
import { type ReactNode, useId, useMemo, useRef, useState } from 'react'
import type { Records } from '../../data/db'
import { ageOn, expensesWithoutLoans, type Retirement } from '../../domain/finance'
import type { Asset, Loan, Profile } from '../../domain/types'
import { latestAge, projectScenario, savedPlan, type Scenario, solve, STEP } from '../../domain/whatIf'
import { money, rate } from '../../format'
import { t } from '../../language'
import { card, plainButton, primaryButton } from '../../ui'
import { ExpensesTooLow } from '../overview/ExpensesTooLow'
import { RetirementCard } from '../overview/RetirementCard'

type Go = (screen: 'Assets' | 'Profile') => void

export function RetirementScreen({ records, onGo }: { records: Records; onGo: Go }) {
  const { profile, assets, loans } = records
  if (profile && expensesWithoutLoans(profile, loans, new Date()) === 0) return <ExpensesTooLow onGo={onGo} />
  if (profile) return <Planner profile={profile} assets={assets} loans={loans} onGo={onGo} />
  return (
    <section className={card}>
      <h2 className="text-lg font-bold tracking-tight">{t('Set up your profile first', 'Lengkapkan profil anda dahulu')}</h2>
      <p className="mt-1 mb-4 max-w-prose text-muted">{t('Your age, salary and monthly expenses are needed to project your retirement.', 'Umur, gaji dan perbelanjaan bulanan anda diperlukan untuk mengunjurkan persaraan.')}</p>
      <button type="button" className={primaryButton} onClick={() => onGo('Profile')}>{t('Set up profile', 'Lengkapkan profil')}</button>
    </section>
  )
}

const result = (gap: number) =>
  `${money(Math.abs(gap))} ${gap > 0 ? t('short each month', 'kurang setiap bulan') : t('left over each month', 'lebih setiap bulan')}`

function Planner({ profile, assets, loans, onGo }: { profile: Profile; assets: Asset[]; loans: Loan[]; onGo: Go }) {
  const today = useMemo(() => new Date(), [])
  const [changes, setChanges] = useState<Partial<Scenario>>({})
  const plan = useMemo(() => savedPlan(profile, assets, loans, today), [profile, assets, loans, today])
  const saved = useMemo(() => projectScenario(plan, profile, assets, loans, today), [plan, profile, assets, loans, today])
  const answers = useMemo(() => solve(plan, profile, assets, loans, today), [plan, profile, assets, loans, today])

  const scenario = { ...plan, ...changes }
  const outlook = projectScenario(scenario, profile, assets, loans, today)
  const changed = (Object.keys(plan) as (keyof Scenario)[]).some((key) => scenario[key] !== plan[key])
  const set = (key: keyof Scenario) => (value: number) => setChanges((now) => ({ ...now, [key]: value }))
  const todaysMoney = Math.abs(outlook.gap) / (1 + profile.inflationRate) ** outlook.years
  const age = ageOn(profile, today)
  const solvable = Object.values(answers).some((answer) => answer !== null)

  const controls = useRef<HTMLElement>(null)
  const attempt = (change: Partial<Scenario>) => {
    setChanges(change)
    // The suggestions sit below the controls, so on phones the result would change out of sight.
    controls.current?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1.65fr_1fr] xl:gap-5">
      <div className="min-w-0 xl:sticky xl:top-9 xl:order-2">
        <RetirementCard lead="gap" profile={profile} outlook={outlook}>
          {outlook.years > 0 && <p className="mt-2 text-sm text-muted">{t(`About ${money(todaysMoney)} in today’s money.`, `Kira-kira ${money(todaysMoney)} mengikut nilai wang hari ini.`)}</p>}
          <p className="mt-2 text-sm font-medium">
            {changed ? t(`Your saved plan: ${result(saved.gap)}.`, `Pelan tersimpan anda: ${result(saved.gap)}.`) : t('This is your saved plan.', 'Ini pelan tersimpan anda.')}
          </p>
        </RetirementCard>
      </div>

      <div className="grid min-w-0 gap-4 xl:gap-5">
        <section ref={controls} aria-labelledby="what-if" className={`${card} scroll-my-4`}>
          <div className="-mt-2 flex items-center justify-between gap-4">
            <h2 id="what-if" className="text-lg font-bold tracking-tight">{t('Try a change', 'Cuba perubahan')}</h2>
            {/* Always takes up space, so the sliders don't move while being dragged. */}
            <button type="button" className={`${plainButton} ${changed ? '' : 'invisible'}`} onClick={() => setChanges({})}>
              <RotateCcw aria-hidden size={16} /> {t('Reset', 'Set semula')}
            </button>
          </div>
          <p className="max-w-prose text-muted">{t('Nothing you try here changes your profile.', 'Apa yang anda cuba di sini tidak mengubah profil anda.')}</p>
          {/* Keeps the result in view while sliding on small screens. */}
          <p aria-hidden className="sticky top-2 z-[1] mt-4 rounded-lg bg-accent-soft px-4 py-3 font-semibold text-accent-ink xl:hidden">
            {result(outlook.gap)}
          </p>
          <p role="status" className="sr-only">{changed && result(outlook.gap)}</p>
          <div className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
            <Slider label={t('Retire at', 'Bersara pada umur')} hint={t('Most EPF savings are locked until 55.', 'Kebanyakan simpanan KWSP terkunci hingga umur 55.')} value={scenario.retirementAge} text={`${scenario.retirementAge}`} min={age} max={latestAge(plan)} step={1} onChange={set('retirementAge')} />
            <Slider label={t('Monthly expenses', 'Perbelanjaan bulanan')} hint={t('In today’s money, without loan instalments.', 'Mengikut nilai wang hari ini, tanpa ansuran pinjaman.')} value={scenario.monthlyExpenses} text={money(scenario.monthlyExpenses)} min={0} max={roundUp(Math.max(plan.monthlyExpenses * 2, answers.monthlyExpenses ?? 0))} step={STEP} onChange={set('monthlyExpenses')} />
            <Slider label={t('Save extra a month', 'Simpanan tambahan sebulan')} hint={t('On top of what you contribute now.', 'Tambahan kepada caruman sekarang.')} value={scenario.extraMonthly} text={money(scenario.extraMonthly)} min={0} max={roundUp(Math.max(2000, answers.extraMonthly ?? 0))} step={STEP} onChange={set('extraMonthly')} />
            <Slider label={t('Return on extra savings', 'Pulangan simpanan tambahan')} hint={t('Starts at your investments’ average.', 'Bermula dengan purata pelaburan anda.')} value={scenario.extraReturn} text={rate(scenario.extraReturn)} min={0} max={Math.max(0.1, plan.extraReturn)} step={0.001} onChange={set('extraReturn')} />
          </div>
        </section>

        <section aria-labelledby="ways" className={card}>
          <h2 id="ways" className="text-lg font-bold tracking-tight">{saved.gap > 0 ? t('Ways to close the gap', 'Cara menutup kekurangan') : t('Room in your plan', 'Kelebihan dalam pelan anda')}</h2>
          <p className="mt-1 max-w-prose text-muted">
            {saved.gap > 0
              ? solvable ? t('Each amount or age is enough on its own. Choose one to try it.', 'Setiap jumlah atau umur sudah memadai dengan sendirinya. Pilih satu untuk mencubanya.') : t('No single change is enough with your current numbers.', 'Tiada satu perubahan yang memadai dengan angka semasa anda.')
              : t('Your saved plan covers your expenses. Choose one to try it.', 'Pelan tersimpan anda menampung perbelanjaan anda. Pilih satu untuk mencubanya.')}
          </p>
          <ul className="mt-3">
            <Way
              text={answers.age === null ? t(`Working until ${latestAge(plan)} wouldn’t be enough on its own.`, `Bekerja hingga umur ${latestAge(plan)} sahaja tidak memadai.`) : t(`Retire at ${answers.age}`, `Bersara pada umur ${answers.age}`)}
              detail={answers.age === null ? undefined : compareAge(answers.age, plan.retirementAge)}
              onTry={answers.age === null ? undefined : () => attempt({ retirementAge: answers.age! })}
            />
            {saved.gap > 0 && (
              <Way
                text={answers.extraMonthly === null ? t('Saving more can’t close the gap.', 'Menambah simpanan tidak dapat menutup kekurangan.') : t(`Save ${money(answers.extraMonthly)} more a month`, `Simpan ${money(answers.extraMonthly)} lagi sebulan`)}
                detail={answers.extraMonthly === null ? undefined : t(`Earning ${rate(plan.extraReturn)} a year`, `Dengan pulangan ${rate(plan.extraReturn)} setahun`)}
                onTry={answers.extraMonthly === null ? undefined : () => attempt({ extraMonthly: answers.extraMonthly! })}
              />
            )}
            <Way
              text={answers.monthlyExpenses === null ? t('Your projected investments wouldn’t cover any expenses.', 'Unjuran pelaburan anda tidak dapat menampung sebarang perbelanjaan.') : t(`Live on ${money(answers.monthlyExpenses)} a month`, `Berbelanja ${money(answers.monthlyExpenses)} sebulan`)}
              detail={answers.monthlyExpenses === null ? undefined : t(`In today’s money. You spend ${money(plan.monthlyExpenses)} now, without loan instalments.`, `Mengikut nilai wang hari ini. Anda berbelanja ${money(plan.monthlyExpenses)} sekarang, tanpa ansuran pinjaman.`)}
              onTry={answers.monthlyExpenses === null ? undefined : () => attempt({ monthlyExpenses: answers.monthlyExpenses! })}
            />
          </ul>
        </section>

        <Breakdown outlook={outlook} onGo={onGo} />
      </div>
    </div>
  )
}

const roundUp = (amount: number) => Math.ceil(amount / 100) * 100

function compareAge(age: number, planned: number) {
  const years = Math.abs(age - planned)
  if (years === 0) return t('The age in your plan', 'Umur dalam pelan anda')
  return t(
    `${years} ${years === 1 ? 'year' : 'years'} ${age > planned ? 'later' : 'earlier'} than your plan`,
    `${years} tahun ${age > planned ? 'lebih lewat' : 'lebih awal'} daripada pelan anda`,
  )
}

interface SliderProps {
  label: string
  hint?: string
  value: number
  text: string
  min: number
  max: number
  step: number
  onChange: (value: number) => void
}

function Slider({ label, hint, value, text, onChange, ...range }: SliderProps) {
  const id = useId()
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-medium">{label}</label>
        <span className="text-lg font-bold tracking-tight whitespace-nowrap tabular-nums">{text}</span>
      </div>
      <input
        id={id}
        type="range"
        {...range}
        value={value}
        aria-valuetext={text}
        aria-describedby={hint && `${id}-hint`}
        onChange={(event) => onChange(event.target.valueAsNumber)}
        className="block h-11 w-full cursor-pointer accent-own"
      />
      {hint && <p id={`${id}-hint`} className="text-sm text-muted">{hint}</p>}
    </div>
  )
}

function Way({ text, detail, onTry }: { text: string; detail?: string; onTry?: () => void }) {
  const content: ReactNode = (
    <span className="min-w-0">
      <span className={`block ${onTry ? 'font-semibold' : 'text-muted'}`}>{text}</span>
      {detail && <span className="block text-sm text-muted">{detail}</span>}
    </span>
  )
  return (
    <li className="border-t border-line first:border-t-0">
      {onTry ? (
        <button type="button" onClick={onTry} className="flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-left hover:text-accent-ink">
          {content}
          <ChevronRight aria-hidden size={16} className="shrink-0 text-muted" />
        </button>
      ) : (
        <div className="py-3">{content}</div>
      )}
    </li>
  )
}

function Breakdown({ outlook, onGo }: { outlook: Retirement; onGo: Go }) {
  const { age, year, investments, loansLeft, netWorth } = outlook
  return (
    <section aria-labelledby="breakdown" className={card}>
      <h2 id="breakdown" className="text-lg font-bold tracking-tight">{t(`What you’d have at ${age}`, `Apa yang anda ada pada umur ${age}`)}</h2>
      {investments.length === 0 ? (
        <>
          <p className="mt-1 mb-4 max-w-prose text-muted">{t('You have no investments yet. Add EPF, ASB or anything else that grows towards retirement.', 'Anda belum ada pelaburan. Tambah KWSP, ASB atau apa-apa yang berkembang untuk persaraan.')}</p>
          <button type="button" className={plainButton} onClick={() => onGo('Assets')}>{t('Go to Assets', 'Pergi ke Aset')}</button>
        </>
      ) : (
        <dl className="mt-3 tabular-nums">
          {investments.toSorted((a, b) => b.value - a.value).map(({ id, name, value }) => (
            <Row key={id} label={name} value={value} />
          ))}
          {loansLeft > 0 && <Row label={t('Loans still owed', 'Pinjaman belum selesai')} value={-loansLeft} />}
          <div className="flex justify-between gap-3 border-t border-axis pt-3 font-bold">
            <dt>{t('Projected net worth', 'Unjuran nilai bersih kekayaan')}</dt>
            <dd className="whitespace-nowrap">{money(netWorth)}</dd>
          </div>
        </dl>
      )}
      <p className="mt-4 max-w-prose text-sm text-muted">
        {t(
          `Shown in ${year} ringgit. This is an estimate that assumes your salary, contributions and returns stay the same every year, and that you live on investment income without selling anything.`,
          `Dalam nilai ringgit tahun ${year}. Ini anggaran yang mengandaikan gaji, caruman dan pulangan anda kekal sama setiap tahun, dan anda hidup dengan pendapatan pelaburan tanpa menjual apa-apa.`,
        )}
      </p>
    </section>
  )
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between gap-3 border-t border-line py-2.5 first:border-t-0">
      <dt className="min-w-0 break-words">{label}</dt>
      <dd className="whitespace-nowrap">{money(value)}</dd>
    </div>
  )
}
