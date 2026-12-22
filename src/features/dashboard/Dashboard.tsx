import { useMemo } from 'react'
import { lastBackup } from '../../data/backup'
import type { Records } from '../../data/db'
import { loanBalance, monthsBetween, projectRetirement, summarise } from '../../domain/finance'
import { healthMetrics } from '../../domain/health'
import { card, primaryButton } from '../../ui'
import { Health } from './Health'
import { Position } from './Position'
import { RetirementGap } from './RetirementGap'

type Destination = 'Assets' | 'Profile'

export function Dashboard({ records, onGo }: { records: Records; onGo: (screen: Destination, section?: string) => void }) {
  const today = useMemo(() => new Date(), [])
  const { profile, assets, loans } = records
  const summary = summarise(profile, assets, loans, today)
  const backup = lastBackup()
  const backupDue = assets.length + loans.length > 0 && (!backup || monthsBetween(backup, today) >= 1)

  return (
    <>
      {assets.length === 0 ? (
        <Notice text="Add your first asset to see your net worth." action="Go to Assets" onAction={() => onGo('Assets')} />
      ) : (
        profile && backupDue && (
          <Notice
            text={backup ? 'Your last backup is over a month old.' : 'You haven’t backed up yet. Your data exists only in this browser.'}
            action="Go to backup"
            onAction={() => onGo('Profile', 'backup')}
          />
        )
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
            <RetirementGap outlook={projectRetirement(profile, assets, loans, today)} />
          </>
        ) : (
          <section aria-labelledby="setup" className={`${card} xl:col-span-2`}>
            <h2 id="setup" className="text-lg font-bold tracking-tight">See your financial health and retirement</h2>
            <p className="mt-1 mb-4 max-w-prose text-muted">Add your age, salary and living costs. They’re needed for your health scores and retirement projection.</p>
            <button type="button" className={primaryButton} onClick={() => onGo('Profile')}>Set up profile</button>
          </section>
        )}
      </div>
    </>
  )
}

function Notice({ text, action, onAction }: { text: string; action: string; onAction: () => void }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-accent-soft p-4 text-accent-ink xl:mb-5">
      <p>{text}</p>
      <button type="button" className={primaryButton} onClick={onAction}>{action}</button>
    </div>
  )
}
