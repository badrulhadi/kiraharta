import { useMemo, useState } from 'react'
import type { Records } from '../../data/db'
import { readLocal, saveLocal } from '../../data/local'
import { expensesWithoutLoans, loanBalance, projectRetirement, summarise } from '../../domain/finance'
import { healthMetrics } from '../../domain/health'
import { t } from '../../language'
import { card, primaryButton } from '../../ui'
import { GetStarted } from './GetStarted'
import { Health } from './Health'
import { Position } from './Position'
import { EpfCheck } from './EpfCheck'
import { ExpensesTooLow } from './ExpensesTooLow'
import { RetirementCard } from './RetirementCard'

type Destination = 'Assets' | 'Loans' | 'Profile'

export function OverviewScreen({ records, onGo }: { records: Records; onGo: (screen: Destination, section?: string) => void }) {
  const today = useMemo(() => new Date(), [])
  const { profile, assets, loans } = records
  const [hidden, setHidden] = useState(() => readLocal('guide-hidden') !== null)
  // Loans don't count, or people without any would see the guide forever.
  const guide = !hidden && (assets.length === 0 || !profile)
  const summary = summarise(profile, assets, loans, today)

  return (
    <>
      {guide && (
        <GetStarted
          records={records}
          onGo={onGo}
          onHide={() => {
            saveLocal('guide-hidden', 'yes')
            setHidden(true)
          }}
        />
      )}
      <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr] xl:gap-5">
        <Position
          netWorth={summary.netWorth}
          assets={assets.map((a) => ({ id: a.id, name: a.name, amount: a.balance }))}
          liabilities={loans.map((l) => ({ id: l.id, name: l.name, amount: loanBalance(l, today) })).filter((l) => l.amount > 0)}
        />
        {profile ? (
          <>
            <Health metrics={healthMetrics(profile, summary)} />
            <div className="grid min-w-0 gap-4 xl:gap-5">
              <EpfCheck assets={assets} profile={profile} today={today} />
              {expensesWithoutLoans(profile, loans, today) > 0
                ? <RetirementCard lead="income" profile={profile} outlook={projectRetirement(profile, assets, loans, today)} />
                : <ExpensesTooLow onGo={onGo} />}
            </div>
          </>
        ) : !guide && (
          <section aria-labelledby="setup" className={`${card} xl:col-span-2`}>
            <h2 id="setup" className="text-lg font-bold tracking-tight">{t('See your financial health and retirement', 'Lihat kesihatan kewangan dan persaraan anda')}</h2>
            <p className="mt-1 mb-4 max-w-prose text-muted">{t('Add your age, salary and monthly expenses. They’re needed for your health scores and retirement projection.', 'Masukkan umur, gaji dan perbelanjaan bulanan anda. Maklumat ini diperlukan untuk skor kesihatan kewangan dan unjuran persaraan.')}</p>
            <button type="button" className={primaryButton} onClick={() => onGo('Profile')}>{t('Set up profile', 'Lengkapkan profil')}</button>
          </section>
        )}
      </div>
    </>
  )
}
