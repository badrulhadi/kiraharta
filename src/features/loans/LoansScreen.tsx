import { ChevronRight, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { loanBalance, loanEnd, monthlyInstalment, monthsBetween } from '../../domain/finance'
import type { Loan } from '../../domain/types'
import { money, monthYear, rate } from '../../format'
import { card, primaryButton } from '../../ui'
import { LoanDialog } from './LoanDialog'

export function LoansScreen({ loans }: { loans: Loan[] }) {
  const [editing, setEditing] = useState<Loan | 'new' | null>(null)
  const today = useMemo(() => new Date(), [])
  const rows = loans
    .map((loan) => ({ loan, balance: loanBalance(loan, today), instalment: monthlyInstalment(loan) }))
    .toSorted((a, b) => b.balance - a.balance)
  const active = rows.filter((row) => row.balance > 0)

  return (
    <>
      <section aria-label="Total owed" className={`${card} blend-soft flex flex-wrap items-center justify-between gap-4`}>
        <div>
          <h2 className="font-medium text-muted">Total owed</h2>
          <p className="mt-1 text-4xl font-bold tracking-tight">{money(active.reduce((sum, r) => sum + r.balance, 0))}</p>
          <p className="mt-1 text-muted">{money(active.reduce((sum, r) => sum + r.instalment, 0))} a month in instalments</p>
        </div>
        <button type="button" className={primaryButton} onClick={() => setEditing('new')}>
          <Plus aria-hidden size={18} /> Add loan
        </button>
      </section>

      {loans.length === 0 ? (
        <div className={`${card} mt-4 xl:mt-5`}>
          <h2 className="text-lg font-bold tracking-tight">No loans added</h2>
          <p className="mt-1 max-w-prose text-muted">Add PTPTN, car, home or personal loans. If you have none, there is nothing to do here.</p>
        </div>
      ) : (
        <ul className="mt-4 grid gap-4 lg:grid-cols-2 xl:mt-5 xl:gap-5">
          {rows.map(({ loan, balance, instalment }) => {
            const months = loan.years * 12
            const paid = Math.min(months, monthsBetween(loan.startDate, today))
            return (
              <li key={loan.id} className="min-w-0">
                <button type="button" onClick={() => setEditing(loan)} className={`${card} block h-full w-full cursor-pointer text-left hover:border-axis`}>
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 text-lg font-bold tracking-tight break-words">{loan.name}</span>
                    <span className="flex items-center gap-2 text-lg font-bold tracking-tight whitespace-nowrap">
                      {balance > 0 ? money(balance) : 'Paid off'}
                      <ChevronRight aria-hidden size={16} className="text-muted" />
                    </span>
                  </span>
                  <span className="mt-1 block text-sm text-muted">
                    {balance > 0 ? `${money(instalment)} a month until ${monthYear(loanEnd(loan))}` : `Ended ${monthYear(loanEnd(loan))}`}
                  </span>
                  <span aria-hidden className="mt-4 block h-3 overflow-hidden rounded bg-line">
                    <span className="block h-full rounded-r bg-owe" style={{ width: `${(paid / months) * 100}%` }} />
                  </span>
                  <span className="mt-2 flex flex-wrap justify-between gap-x-3 text-sm text-muted">
                    <span>{paid} of {months} instalments paid</span>
                    <span>{rate(loan.annualRate)} {loan.method === 'flat' ? 'flat' : 'reducing'}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <p className="mt-5 max-w-prose text-sm text-muted">
        Balances are estimates that assume every instalment was paid on time. Flat-rate balances include interest not yet due, so settling early may cost less.
      </p>
      <p className="mt-2 max-w-prose text-sm text-muted">Saved in this browser only. You can back up from Profile.</p>

      {editing && <LoanDialog loan={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </>
  )
}
