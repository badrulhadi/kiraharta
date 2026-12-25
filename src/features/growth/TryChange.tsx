import { Info, RotateCcw } from 'lucide-react'
import type { Growth, GrowthChange } from '../../domain/growth'
import { latestAge } from '../../domain/whatIf'
import { money } from '../../format'
import { amountText, parseAmount, parseRate, rateText } from '../../forms/parse'
import { Stepper } from '../../forms/Stepper'
import { Explanation, InfoPopup } from '../../InfoPopup'
import { t } from '../../language'
import { card, plainButton } from '../../ui'

const wholeNumber = (text: string) => (/^\s*\d{1,3}\s*$/.test(text) ? Number(text) : null)

interface Props {
  /** The saved plan. */
  plan: Growth
  /** The plan with the change. */
  growth: Growth
  change: GrowthChange
  changed: boolean
  onChange: (change: Partial<GrowthChange>) => void
  onReset: () => void
}

const about = (): [string, string][] => [
  [t('Extra a month', 'Tambahan sebulan'), t('Saved on top of what you contribute now. It earns the average return of your current investments.', 'Simpanan selain caruman anda sekarang. Pulangannya ialah purata pulangan pelaburan semasa anda.')],
  [t('Yearly raise', 'Kenaikan setahun'), t('All your contributions, including EPF, go up by this much each year. For example, as your salary grows.', 'Semua caruman anda, termasuk KWSP, naik sebanyak ini setiap tahun. Contohnya, apabila gaji anda naik.')],
  [t('Retire at', 'Umur bersara'), t('Contributions stop at this age.', 'Caruman berhenti pada umur ini.')],
]

/** Numbers to try that change the graph. Nothing here is saved. */
export function TryChange({ plan, growth, change, changed, onChange, onReset }: Props) {
  const now = plan.points[0]!
  const before = plan.points.at(-1)!
  const after = growth.points.at(-1)!
  const at = ({ total, age, year }: typeof after) => t(`${money(total)} at ${age}, in ${year}`, `${money(total)} pada umur ${age}, tahun ${year}`)
  const result = at(after)
  // Amounts in different years can't be compared by taking one from the other.
  const comparison = !changed
    ? t('This is your current plan.', 'Ini pelan semasa anda.')
    : after.year === before.year
      ? t(`${money(after.total - before.total)} more than your current plan.`, `${money(after.total - before.total)} lebih daripada pelan semasa anda.`)
      : t(`Your current plan: ${at(before)}.`, `Pelan semasa anda: ${at(before)}.`)

  return (
    <section aria-labelledby="try-change" className={`${card} min-w-0`}>
      <div className="-mt-2 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center">
          <h2 id="try-change" className="text-lg font-bold tracking-tight">{t('Try a change', 'Cuba perubahan')}</h2>
          <InfoPopup
            title={t('About these changes', 'Tentang perubahan ini')}
            text={t('See how a different choice could change your graph.', 'Lihat bagaimana pilihan berbeza boleh mengubah graf anda.')}
            details={<Explanation parts={about()} />}
            label={t('About these changes', 'Tentang perubahan ini')}
            className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:text-ink"
          >
            <Info aria-hidden size={18} />
          </InfoPopup>
        </div>
        {/* Always takes up space, so nothing moves when it appears. */}
        <button type="button" className={`${plainButton} shrink-0 whitespace-nowrap ${changed ? '' : 'invisible'}`} onClick={onReset}>
          <RotateCcw aria-hidden size={16} /> <span className="max-[359px]:sr-only">{t('Reset', 'Set semula')}</span>
        </button>
      </div>
      <p className="text-muted">{t('Nothing you try here is saved.', 'Apa yang anda cuba di sini tidak disimpan.')}</p>
      {/* Stays in view on phones, where the graph is out of sight. */}
      <div aria-hidden className="sticky top-2 z-[1] mt-3 rounded-lg bg-accent-soft px-3 py-2 text-accent-ink">
        <p className="font-semibold">{result}</p>
        <p className="text-sm">{comparison}</p>
      </div>
      <p role="status" className="sr-only">{changed && `${result}. ${comparison}`}</p>
      <div className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2 xl:grid-cols-1">
        <Stepper label={t('Extra a month', 'Tambahan sebulan')} prefix="RM" value={change.extraMonthly} fallback={0} min={0} max={100_000} step={50} show={amountText} read={parseAmount} onChange={(extraMonthly) => onChange({ extraMonthly })} />
        <Stepper label={t('Yearly raise', 'Kenaikan setahun')} suffix="%" value={change.raise} fallback={0} min={0} max={0.1} step={0.005} show={rateText} read={parseRate} onChange={(raise) => onChange({ raise })} />
        <Stepper label={t('Retire at', 'Umur bersara')} value={change.retirementAge} fallback={before.age} min={now.age + 1} max={latestAge({ retirementAge: before.age })} step={1} show={String} read={wholeNumber} onChange={(retirementAge) => onChange({ retirementAge })} />
      </div>
    </section>
  )
}
