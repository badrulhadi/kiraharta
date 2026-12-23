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
import { inLanguage, t } from '../../language'
import { card, primaryButton } from '../../ui'
import { Backup } from './Backup'
import { Install } from './Install'
import { emptyProfile, type ProfileForm, profileSchema, toProfileForm } from './profileForm'

/** Edits not yet saved. The app holds them so switching screens doesn't lose them. */
export type ProfileDraft = RefObject<ProfileForm | null>

const netSalaryHelp = () => ({
  title: t('Not sure of your net salary?', 'Tidak pasti gaji bersih anda?'),
  text: t('Check your payslip, or work it out from your gross salary with the calculator at payroll.my. It covers EPF, SOCSO, EIS and tax. It’s a separate website, so anything you enter there goes to them, not Kira Harta.', 'Semak slip gaji anda, atau kira daripada gaji kasar dengan kalkulator di payroll.my. Ia merangkumi KWSP, PERKESO, SIP dan cukai. Ia laman web berasingan, jadi apa yang anda masukkan di sana dihantar kepada mereka, bukan Kira Harta.'),
  link: { url: 'https://payroll.my/', text: t('Open payroll.my', 'Buka payroll.my') },
})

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
      setError('monthlyExpenses', { message: t(`Your loan instalments alone are ${money(instalments)} a month. Include them here.`, `Ansuran pinjaman anda sahaja sudah ${money(instalments)} sebulan. Masukkan sekali di sini.`) }, { shouldFocus: true })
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
        <Section title={t('About you', 'Tentang anda')}>
          <Field label={t('Nickname', 'Nama panggilan')} maxLength={60} {...field('name')} />
          <Field label={t('Birth year', 'Tahun lahir')} inputMode="numeric" {...field('birthYear')} />
        </Section>
        <Section title={t('Monthly money', 'Wang bulanan')}>
          <Field label={t('Gross salary (RM)', 'Gaji kasar (RM)')} hint={t('Before EPF, tax and other deductions.', 'Sebelum KWSP, cukai dan potongan lain.')} amount {...field('grossSalary')} />
          <Field label={t('Net salary (RM)', 'Gaji bersih (RM)')} hint={t('What reaches your bank account.', 'Jumlah yang masuk ke akaun bank anda.')} info={netSalaryHelp()} amount {...field('netSalary')} />
          <Field
            label={t('Monthly expenses (RM)', 'Perbelanjaan bulanan (RM)')}
            hint={instalments > 0
              ? t(`Everything you spend, including your ${money(instalments)} in loan instalments. Update it when a loan starts or ends.`, `Semua yang anda belanjakan, termasuk ansuran pinjaman ${money(instalments)}. Kemas kini apabila pinjaman bermula atau tamat.`)
              : t('Everything you spend, including any loan instalments.', 'Semua yang anda belanjakan, termasuk ansuran pinjaman.')}
            amount {...field('monthlyExpenses')} />
        </Section>
        <Section title={t('EPF', 'KWSP')}>
          <Field label={t('Your contribution (%)', 'Caruman anda (%)')} hint={inLanguage(suggestions.employeeEpfRate.text)} {...number} {...field('employeeEpfRate')} />
          <Field label={t('Employer contribution (%)', 'Caruman majikan (%)')} hint={inLanguage(suggestions.employerEpfRate.text)} {...number} {...field('employerEpfRate')} />
        </Section>
        <Section title={t('Retirement', 'Persaraan')}>
          <Field label={t('Retirement age', 'Umur persaraan')} hint={t('When you plan to stop working.', 'Bila anda bercadang berhenti bekerja.')} info={suggestionInfo(suggestions.retirementAge)} inputMode="numeric" {...field('retirementAge')} />
          <Field label={t('Inflation a year (%)', 'Inflasi setahun (%)')} hint={t('How fast you expect prices to rise.', 'Anggaran kadar kenaikan harga.')} info={suggestionInfo(suggestions.inflationRate)} {...number} {...field('inflationRate')} />
          <Field label={t('Passive income rate (%)', 'Kadar pendapatan pasif (%)')} hint={t('Yearly income you’d take from your investments.', 'Pendapatan setahun yang anda ambil daripada pelaburan.')} info={suggestionInfo(suggestions.passiveIncomeRate)} {...number} {...field('passiveIncomeRate')} />
        </Section>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-5">
          <button type="submit" className={primaryButton}>{t('Save profile', 'Simpan profil')}</button>
          <p role="status" className={status === 'failed' ? 'font-medium text-danger-ink' : 'text-muted'}>
            {status === 'failed'
              ? t('That didn’t save. Your browser may be out of space or blocking storage.', 'Tidak dapat disimpan. Pelayar anda mungkin kehabisan ruang atau menyekat storan.')
              : status === 'saved' ? t('Saved', 'Disimpan') : isDirty ? t('Not saved yet', 'Belum disimpan') : ''}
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
