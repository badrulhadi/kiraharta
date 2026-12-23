import { zodResolver } from '@hookform/resolvers/zod'
import { type ReactNode, type RefObject, useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { PROFILE_ID, type Records, saveProfile } from '../../data/db'
import { suggestions } from '../../data/suggestions'
import { totalInstalments } from '../../domain/finance'
import { money } from '../../format'
import { Field } from '../../forms/fields'
import { suggestionInfo } from '../../forms/suggestionInfo'
import { card, primaryButton } from '../../ui'
import { Backup } from './Backup'
import { Install } from './Install'
import { emptyProfile, type ProfileForm, profileSchema, toProfileForm } from './profileForm'

/** Edits not yet saved. The app holds them so switching screens doesn't lose them. */
export type ProfileDraft = RefObject<ProfileForm | null>

const netSalaryHelp = {
  title: 'Not sure of your net salary?',
  text: 'Check your payslip, or work it out from your gross salary with the calculator at payroll.my. It covers EPF, SOCSO, EIS and tax. It’s a separate website, so anything you enter there goes to them, not Kira Harta.',
  link: { url: 'https://payroll.my/', text: 'Open payroll.my' },
}

export function ProfileScreen({ records, draft }: { records: Records; draft: ProfileDraft }) {
  const { profile, loans } = records
  const instalments = useMemo(() => totalInstalments(loans, new Date()), [loans])
  /** Goes up when all records are replaced or cleared, so the form reloads. */
  const [replaced, setReplaced] = useState(0)
  const [status, setStatus] = useState<'idle' | 'saved' | 'failed'>('idle')
  const { register, handleSubmit, watch, reset, setError, formState } = useForm<ProfileForm, unknown, z.output<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: profile ? toProfileForm(profile) : emptyProfile,
  })
  const { errors, isDirty } = formState

  useEffect(() => {
    const saved = profile ? toProfileForm(profile) : emptyProfile
    reset(saved)
    if (draft.current) reset(draft.current, { keepDefaultValues: true })
  }, [profile, replaced, reset, draft])

  useEffect(() => {
    const typing = watch((values, { name }) => {
      if (!name) return
      draft.current = values as ProfileForm
      setStatus('idle')
    })
    return () => typing.unsubscribe()
  }, [watch, draft])

  const save = handleSubmit(async (values) => {
    if (values.monthlyExpenses < instalments) {
      setError('monthlyExpenses', { message: `Your loan instalments alone are ${money(instalments)} a month. Include them here.` }, { shouldFocus: true })
      return
    }
    try {
      await saveProfile({ id: PROFILE_ID, ...values })
      draft.current = null
      reset(toProfileForm({ id: PROFILE_ID, ...values }))
      setStatus('saved')
    } catch {
      setStatus('failed')
    }
  })

  const field = (name: keyof ProfileForm) => ({ ...register(name), error: errors[name]?.message })
  const number = { inputMode: 'decimal' } as const

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1.65fr_1fr] xl:gap-5">
      <form noValidate onSubmit={save} className={`${card} min-w-0`}>
        <Section title="About you">
          <Field label="Nickname" maxLength={60} {...field('name')} />
          <Field label="Birth year" inputMode="numeric" {...field('birthYear')} />
        </Section>
        <Section title="Monthly money">
          <Field label="Gross salary (RM)" hint="Before EPF, tax and other deductions." amount {...field('grossSalary')} />
          <Field label="Net salary (RM)" hint="What reaches your bank account." info={netSalaryHelp} amount {...field('netSalary')} />
          <Field
            label="Monthly expenses (RM)"
            hint={instalments > 0
              ? `Everything you spend, including your ${money(instalments)} in loan instalments. Update it when a loan starts or ends.`
              : 'Everything you spend, including any loan instalments.'}
            amount {...field('monthlyExpenses')} />
        </Section>
        <Section title="EPF">
          <Field label="Your contribution (%)" hint={suggestions.employeeEpfRate.text} {...number} {...field('employeeEpfRate')} />
          <Field label="Employer contribution (%)" hint={suggestions.employerEpfRate.text} {...number} {...field('employerEpfRate')} />
        </Section>
        <Section title="Retirement">
          <Field label="Retirement age" hint="When you plan to stop working." info={suggestionInfo(suggestions.retirementAge)} inputMode="numeric" {...field('retirementAge')} />
          <Field label="Inflation a year (%)" hint="How fast you expect prices to rise." info={suggestionInfo(suggestions.inflationRate)} {...number} {...field('inflationRate')} />
          <Field label="Passive income rate (%)" hint="Yearly income you’d take from your investments." info={suggestionInfo(suggestions.passiveIncomeRate)} {...number} {...field('passiveIncomeRate')} />
        </Section>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-5">
          <button type="submit" className={primaryButton}>Save profile</button>
          <p role="status" className={status === 'failed' ? 'font-medium text-danger-ink' : 'text-muted'}>
            {status === 'failed'
              ? 'That didn’t save. Your browser may be out of space or blocking storage.'
              : status === 'saved' ? 'Saved' : isDirty ? 'Not saved yet' : ''}
          </p>
        </div>
      </form>
      <div className="grid min-w-0 gap-4 xl:gap-5">
        <Backup
          records={records}
          onReplaced={() => {
            draft.current = null
            setReplaced((n) => n + 1)
            setStatus('idle')
          }}
        />
        <Install />
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="mt-6 border-t border-line pt-5 first:mt-0 first:border-t-0 first:pt-0">
      <legend className="float-left mb-4 text-lg font-bold tracking-tight">{title}</legend>
      <div className="clear-both grid items-start gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  )
}
