import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { deleteLoan, newId, PROFILE_ID, saveLoan } from '../../data/db'
import { dateText } from '../../domain/dates'
import { loanBalance, monthlyInstalment } from '../../domain/finance'
import type { Loan } from '../../domain/types'
import { money } from '../../format'
import { Check, Field, Presets } from '../../forms/fields'
import { FormDialog } from '../../forms/FormDialog'
import { t } from '../../language'
import { emptyLoan, type LoanForm, loanPresets, loanSchema, toLoanForm } from './loanForm'

export function LoanDialog({ loan, onClose }: { loan: Loan | null; onClose: () => void }) {
  const { register, handleSubmit, watch, reset, getValues, setFocus, formState } = useForm<LoanForm, unknown, z.output<typeof loanSchema>>({
    resolver: zodResolver(loanSchema),
    defaultValues: loan ? toLoanForm(loan) : emptyLoan,
  })
  const { errors, isDirty } = formState
  const values = watch()
  const today = new Date()
  const preview = loanSchema.safeParse(values)
  const draft = preview.success ? { id: '', profileId: PROFILE_ID, ...preview.data } : null

  return (
    <FormDialog
      title={loan ? t(`Edit ${loan.name}`, `Edit ${loan.name}`) : t('Add loan', 'Tambah pinjaman')}
      submitLabel={loan ? t('Save', 'Simpan') : t('Add loan', 'Tambah pinjaman')}
      existing={loan ? { name: loan.name, remove: () => deleteLoan(loan.id) } : undefined}
      onClose={onClose}
      dirty={isDirty}
      onSubmit={(attempt) =>
        handleSubmit((data) =>
          attempt(() => saveLoan({ id: loan?.id ?? newId(), profileId: loan?.profileId ?? PROFILE_ID, ...data })),
        )()
      }
    >
      {!loan && (
        <Presets
          options={loanPresets()}
          current={values.name}
          onPick={(preset) => {
            // Focus first: reset forgets the inputs until the next render.
            setFocus('principal')
            reset({ ...preset, principal: getValues('principal'), startDate: getValues('startDate') }, { keepDefaultValues: true })
          }}
        />
      )}
      <div className="mt-5 space-y-4">
        <Field label={t('Name', 'Nama')} error={errors.name?.message} maxLength={60} {...register('name')} />
        <Field label={t('Amount borrowed (RM)', 'Jumlah dipinjam (RM)')} hint={t('The original amount, not what is left.', 'Jumlah asal, bukan baki yang tinggal.')} error={errors.principal?.message} amount {...register('principal')} />
        <fieldset className="space-y-3">
          <legend className="mb-2 font-medium">{t('How interest or profit is charged', 'Cara faedah atau keuntungan dikenakan')}</legend>
          <Check type="radio" value="flat" label={t('Flat rate', 'Kadar rata (flat)')} hint={t('On the original amount. Usual for PTPTN and many car and personal loans.', 'Atas jumlah asal. Biasa untuk PTPTN serta banyak pinjaman kereta dan peribadi.')} {...register('method')} />
          <Check type="radio" value="reducing" label={t('Reducing balance', 'Baki berkurangan')} hint={t('On what is still owed. Usual for home loans. Also used by many car loans signed since June 2026. Check your agreement.', 'Atas baki yang belum dibayar. Biasa untuk pinjaman rumah. Turut digunakan oleh banyak pinjaman kereta yang ditandatangani sejak Jun 2026. Semak perjanjian anda.')} {...register('method')} />
        </fieldset>
        <div className="grid grid-cols-2 items-start gap-4">
          <Field label={t('Rate a year (%)', 'Kadar setahun (%)')} error={errors.annualRate?.message} inputMode="decimal" {...register('annualRate')} />
          <Field label={t('Length (years)', 'Tempoh (tahun)')} error={errors.years?.message} inputMode="decimal" {...register('years')} />
        </div>
        <Field label={t('Start date', 'Tarikh mula')} type="date" max={dateText(today)} hint={t('One instalment is counted as paid each month after this.', 'Satu ansuran dikira sebagai dibayar setiap bulan selepas tarikh ini.')} error={errors.startDate?.message} {...register('startDate')} />
        {draft && (
          <dl className="grid grid-cols-2 gap-4 rounded-xl bg-accent-soft p-4 text-accent-ink">
            <div>
              <dt className="text-sm">{t('Monthly instalment', 'Ansuran bulanan')}</dt>
              <dd className="text-lg font-bold">{money(monthlyInstalment(draft))}</dd>
            </div>
            <div>
              <dt className="text-sm">{t('Still owed today', 'Baki hutang hari ini')}</dt>
              <dd className="text-lg font-bold">{money(loanBalance(draft, today))}</dd>
            </div>
          </dl>
        )}
      </div>
    </FormDialog>
  )
}
