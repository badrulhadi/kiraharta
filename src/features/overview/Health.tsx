import { ChevronDown, CircleAlert, CircleCheck, CircleHelp, Crown, Info, TriangleAlert } from 'lucide-react'
import { groupName, GROUPS, type Level, levelName, LEVELS, type Metric } from '../../domain/health'
import { percent } from '../../format'
import { InfoPopup } from '../../InfoPopup'
import { t } from '../../language'
import { card } from '../../ui'

const looks = {
  Weak: { icon: CircleAlert, text: 'text-critical', fill: 'bg-critical' },
  Fair: { icon: TriangleAlert, text: 'text-warning', fill: 'bg-warning' },
  Strong: { icon: CircleCheck, text: 'text-good', fill: 'bg-good' },
  Excellent: { icon: Crown, text: 'text-good', fill: 'bg-good' },
} satisfies Record<Level, object>

function show({ value, unit }: Metric) {
  if (value === null) return t('No score', 'Tiada skor')
  if (unit === 'percent') return percent(value)
  const rounded = Number(value.toFixed(1)) // 4, not 4.0
  return unit === 'months'
    ? t(`${rounded} ${rounded === 1 ? 'month' : 'months'}`, `${rounded} bulan`)
    : t(`${rounded}x salary`, `${rounded}x gaji`)
}

export function Health({ metrics }: { metrics: Metric[] }) {
  return (
    <section aria-labelledby="health" className={`${card} min-w-0`}>
      <h2 id="health" className="text-lg font-bold tracking-tight">{t('Financial health', 'Kesihatan kewangan')}</h2>
      <p className="mt-1 text-sm text-muted">{t('How strong your finances are today, based on your assets, loans and profile.', 'Sejauh mana kukuhnya kewangan anda hari ini, berdasarkan aset, pinjaman dan profil anda.')}</p>
      {GROUPS.map((group) => (
        <div key={group} className="mt-5">
          <h3 id={`health-${group}`} className="border-b border-axis pb-2 text-sm font-semibold text-muted">{groupName(group)}</h3>
          <ul aria-labelledby={`health-${group}`}>
            {metrics.filter((m) => m.group === group).map((m) => <Row key={m.id} metric={m} />)}
          </ul>
        </div>
      ))}
    </section>
  )
}

function Row({ metric }: { metric: Metric }) {
  const look = metric.level && looks[metric.level]
  const Icon = look ? look.icon : CircleHelp
  // One bar for each grade this score can reach, so the top grade fills them all.
  const levels = LEVELS.filter((level) => metric.grades.some((g) => g.level === level))
  const reached = metric.level ? levels.indexOf(metric.level) : -1
  return (
    <li className="border-t border-line first:border-t-0">
      <details className="group">
        <summary className="grid cursor-pointer grid-cols-[1fr_auto_1rem] items-center gap-x-3 gap-y-2 py-3.5 sm:grid-cols-[1fr_6rem_5.5rem_6rem_1rem]">
          <span className="font-semibold">{metric.name}</span>
          <span className="text-right tabular-nums">{show(metric)}</span>
          <ChevronDown aria-hidden size={16} className="text-muted transition-transform group-open:rotate-180 motion-reduce:transition-none sm:order-last" />
          <span aria-hidden className="flex gap-0.5">
            {levels.map((level, i) => (
              <span key={level} className={`h-1.5 flex-1 rounded-full ${look && i <= reached ? look.fill : 'bg-line'}`} />
            ))}
          </span>
          <span className="flex w-24 items-center gap-1.5 text-sm font-medium">
            <Icon aria-hidden size={16} className={look ? look.text : 'text-muted'} />
            {metric.level ? levelName(metric.level) : t('No data', 'Tiada data')}
          </span>
        </summary>
        <div className="max-w-prose pb-4 text-muted">
          <p>{metric.question}</p>
          <p className="mt-1 text-ink">{metric.advice}</p>
          <InfoPopup
            title={metric.name}
            text={metric.question}
            details={<Scoring metric={metric} />}
            className="-mb-2 flex min-h-11 items-center gap-2 font-medium text-accent-ink hover:underline"
          >
            <Info aria-hidden size={18} /> {t('How this is scored', 'Cara skor dikira')}
          </InfoPopup>
        </div>
      </details>
    </li>
  )
}

function Scoring({ metric }: { metric: Metric }) {
  return (
    <>
      <h4 className="mt-4 font-semibold">{t('Standard term', 'Istilah standard')}</h4>
      <p>{metric.term}</p>
      <h4 className="mt-4 font-semibold">{t('Formula', 'Formula')}</h4>
      <p>{metric.formula}</p>
      {metric.working && <p className="mt-1 text-sm text-muted tabular-nums">{t('Yours:', 'Anda:')} {metric.working} = {show(metric)}</p>}
      <h4 className="mt-4 font-semibold">{t('Grades', 'Gred')}{metric.gradesFor && t(` for ${metric.gradesFor}`, ` untuk ${metric.gradesFor}`)}</h4>
      <ul className="mt-1">
        {metric.grades.map(({ level, range }) => {
          const { icon: Icon, text } = looks[level]
          const yours = level === metric.level
          return (
            <li key={level} className={`-mx-2 flex items-start gap-2 rounded-lg px-2 py-1.5 ${yours ? 'bg-accent-soft font-semibold text-accent-ink' : ''}`}>
              <Icon aria-hidden size={16} className={`mt-1 shrink-0 ${text}`} />
              <span className="w-20 shrink-0">{levelName(level)}</span>
              <span className="min-w-0">{range}{yours && <span className="block text-sm font-medium">{t('Your grade', 'Gred anda')}</span>}</span>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-sm text-muted">{t('These grades are general guides, not official limits.', 'Gred ini panduan umum, bukan had rasmi.')}</p>
    </>
  )
}
