import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { deleteLoan, newId, PROFILE_ID, saveLoan } from '../../data/db'
import { loanBalance, monthlyInstalment } from '../../domain/finance'
import type { Loan } from '../../domain/types'
import { money } from '../../format'
import { Check, Field, Presets } from '../../forms/fields'
import { FormDialog } from '../../forms/FormDialog'
import { dateText } from '../../forms/parse'
import { emptyLoan, type LoanForm, loanPresets, loanSchema, toLoanForm } from './loanForm'

export function LoanDialog({ loan, onClose }: { loan: Loan | null; onClose: () => void }) {
  const { register, handleSubmit, watch, reset, getValues, setFocus, formState } = useForm<LoanForm, unknown, z.output<typeof loanSchema>>({
    resolver: zodResolver(loanSchema),
    defaultValues: loan ? toLoanForm(loan) : emptyLoan,
  })
  const { errors } = formState
  const values = watch()
  const today = new Date()
  const preview = loanSchema.safeParse(values)
  const draft = preview.success ? { id: '', profileId: PROFILE_ID, ...preview.data } : null

  return (
    <FormDialog
      title={loan ? `Edit ${loan.name}` : 'Add loan'}
      submitLabel={loan ? 'Save' : 'Add loan'}
      existing={loan ? { name: loan.name, remove: () => deleteLoan(loan.id) } : undefined}
      onClose={onClose}
      onSubmit={(attempt) =>
        handleSubmit((data) =>
          attempt(() => saveLoan({ id: loan?.id ?? newId(), profileId: loan?.profileId ?? PROFILE_ID, ...data })),
        )()
      }
    >
      {!loan && (
        <Presets
          options={loanPresets}
          current={values.name}
          onPick={(preset) => {
            // Focus first: reset forgets the inputs until the next render.
            setFocus('principal')
            reset({ ...preset, principal: getValues('principal'), startDate: getValues('startDate') })
          }}
        />
      )}
      <div className="mt-5 space-y-4">
        <Field label="Name" error={errors.name?.message} maxLength={60} {...register('name')} />
        <Field label="Amount borrowed (RM)" hint="The original amount, not what is left." error={errors.principal?.message} inputMode="decimal" {...register('principal')} />
        <fieldset className="space-y-3">
          <legend className="mb-2 font-medium">How interest or profit is charged</legend>
          <Check type="radio" value="flat" label="Flat rate" hint="On the original amount. Usual for PTPTN and many car and personal loans." {...register('method')} />
          <Check type="radio" value="reducing" label="Reducing balance" hint="On what is still owed. Usual for home loans. Also used by many car loans signed since June 2026. Check your agreement." {...register('method')} />
        </fieldset>
        <div className="grid grid-cols-2 items-start gap-4">
          <Field label="Rate a year (%)" error={errors.annualRate?.message} inputMode="decimal" {...register('annualRate')} />
          <Field label="Length (years)" error={errors.years?.message} inputMode="decimal" {...register('years')} />
        </div>
        <Field label="Start date" type="date" max={dateText(today)} hint="One instalment is counted as paid each month after this." error={errors.startDate?.message} {...register('startDate')} />
        {draft && (
          <dl className="grid grid-cols-2 gap-4 rounded-xl bg-accent-soft p-4 text-accent-ink">
            <div>
              <dt className="text-sm">Monthly instalment</dt>
              <dd className="text-lg font-bold">{money(monthlyInstalment(draft))}</dd>
            </div>
            <div>
              <dt className="text-sm">Still owed today</dt>
              <dd className="text-lg font-bold">{money(loanBalance(draft, today))}</dd>
            </div>
          </dl>
        )}
      </div>
    </FormDialog>
  )
}
