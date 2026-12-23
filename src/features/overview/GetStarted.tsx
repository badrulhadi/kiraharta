import { ChevronRight, Circle, CircleCheck } from 'lucide-react'
import { useState } from 'react'
import type { Records } from '../../data/db'
import { hasNoLoans, saveNoLoans } from '../../data/guide'
import { card } from '../../ui'

type Destination = 'Assets' | 'Loans' | 'Profile'

const link = 'inline-flex min-h-11 cursor-pointer items-center font-medium text-accent-ink underline underline-offset-4'

/** Guides a new user through the first steps. Overview decides when to show it. */
export function GetStarted({ records, onGo, onHide }: {
  records: Records
  onGo: (screen: Destination, section?: string) => void
  onHide: () => void
}) {
  const { profile, assets, loans } = records
  const [noLoans, setNoLoans] = useState(hasNoLoans)
  const steps: { screen: Destination; title: string; text: string; done: boolean }[] = [
    { screen: 'Assets', title: 'Add what you own', text: 'EPF, ASB, savings, house or car', done: assets.length > 0 },
    { screen: 'Loans', title: 'Add what you owe', text: 'PTPTN, car or home loan', done: loans.length > 0 || noLoans },
    { screen: 'Profile', title: 'Set up your profile', text: 'Age, salary and expenses, for your health scores and retirement', done: profile !== null },
  ]
  const isNew = steps.every((step) => step.screen === 'Loans' ? loans.length === 0 : !step.done)

  return (
    <section aria-labelledby="get-started" className={`${card} mb-4 xl:mb-5`}>
      <h2 id="get-started" className="text-lg font-bold tracking-tight">Get started</h2>
      <p className="mt-1 text-muted">See your net worth and financial health in a few minutes.</p>
      <ol className="mt-3">
        {steps.map(({ screen, title, text, done }) => (
          <li key={screen} className="border-t border-line">
            {done ? (
              <p className="flex min-h-11 items-center gap-3 py-3 text-muted">
                <CircleCheck aria-hidden size={22} className="shrink-0 text-good" />
                <span>{title}<span className="sr-only">, done</span></span>
              </p>
            ) : (
              <button type="button" onClick={() => onGo(screen)} className="flex w-full cursor-pointer items-center gap-3 py-3 text-left hover:text-accent-ink">
                <Circle aria-hidden size={22} className="shrink-0 text-muted" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{title}</span>
                  <span className="block text-sm text-muted">{text}</span>
                </span>
                <ChevronRight aria-hidden size={18} className="shrink-0 text-muted" />
              </button>
            )}
            {screen === 'Loans' && !done && (
              <button
                type="button"
                className={`${link} -mt-2 mb-1 ml-[2.125rem] text-sm`}
                onClick={() => {
                  saveNoLoans()
                  setNoLoans(true)
                }}
              >
                I have no loans
              </button>
            )}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-x-6 border-t border-line pt-2 text-sm">
        {isNew && (
          <p className="flex flex-wrap items-center gap-x-1.5 text-muted">
            Used Kira Harta before?
            <button type="button" className={link} onClick={() => onGo('Profile', 'backup')}>Restore a backup</button>
          </p>
        )}
        <button type="button" className={link} onClick={onHide}>Hide this</button>
      </div>
    </section>
  )
}
