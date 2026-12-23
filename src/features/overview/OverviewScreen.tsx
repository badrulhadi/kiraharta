import { useMemo } from 'react'
import type { Records } from '../../data/db'
import { expensesWithoutLoans, loanBalance, projectRetirement, summarise } from '../../domain/finance'
import { healthMetrics } from '../../domain/health'
import { card, primaryButton } from '../../ui'
import { Health } from './Health'
import { Position } from './Position'
import { ExpensesTooLow } from './ExpensesTooLow'
import { RetirementCard } from './RetirementCard'

type Destination = 'Assets' | 'Profile'

export function OverviewScreen({ records, onGo }: { records: Records; onGo: (screen: Destination) => void }) {
  const today = useMemo(() => new Date(), [])
  const { profile, assets, loans } = records
  const summary = summarise(profile, assets, loans, today)

  return (
    <>
      {assets.length === 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-accent-soft p-4 text-accent-ink xl:mb-5">
          <p>Add your first asset to see your net worth.</p>
          <button type="button" className={primaryButton} onClick={() => onGo('Assets')}>Go to Assets</button>
        </div>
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
            {expensesWithoutLoans(profile, loans, today) > 0
              ? <RetirementCard lead="income" profile={profile} outlook={projectRetirement(profile, assets, loans, today)} />
              : <ExpensesTooLow onGo={onGo} />}
          </>
        ) : (
          <section aria-labelledby="setup" className={`${card} xl:col-span-2`}>
            <h2 id="setup" className="text-lg font-bold tracking-tight">See your financial health and retirement</h2>
            <p className="mt-1 mb-4 max-w-prose text-muted">Add your age, salary and monthly expenses. They’re needed for your health scores and retirement projection.</p>
            <button type="button" className={primaryButton} onClick={() => onGo('Profile')}>Set up profile</button>
          </section>
        )}
      </div>
    </>
  )
}
