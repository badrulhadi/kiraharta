import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { deleteAsset, newId, PROFILE_ID, saveAsset } from '../../data/db'
import { monthlyContribution } from '../../domain/finance'
import type { Asset, Profile } from '../../domain/types'
import { money } from '../../format'
import { Check, Field, Presets } from '../../forms/fields'
import { FormDialog } from '../../forms/FormDialog'
import { t } from '../../language'
import { type AssetForm, assetPresets, assetSchema, emptyForm, isCarOrProperty, isEpf, returnInfo, toForm } from './assetForm'

interface Props {
  asset: Asset | null
  profile: Profile | null
  /** The field to start on when editing. */
  start?: 'balance' | 'epfRetirement'
  onClose: () => void
}

export function AssetDialog({ asset, profile, start = 'balance', onClose }: Props) {
  const { register, handleSubmit, watch, reset, getValues, setFocus, formState } = useForm<AssetForm, unknown, z.output<typeof assetSchema>>({
    resolver: zodResolver(assetSchema),
    defaultValues: asset ? toForm(asset) : emptyForm,
  })
  const { errors, isDirty } = formState
  const [name, investment, fromSalary] = watch(['name', 'investment', 'fromSalary'])
  const epf = isEpf(name)
  const locked = isCarOrProperty(name)

  useEffect(() => {
    // Updating a balance is the usual reason to open an existing asset.
    if (asset) setFocus(start, { shouldSelect: true })
  }, [asset, start, setFocus])

  return (
    <FormDialog
      title={asset ? t(`Edit ${asset.name}`, `Edit ${asset.name}`) : t('Add asset', 'Tambah aset')}
      submitLabel={asset ? t('Save', 'Simpan') : t('Add asset', 'Tambah aset')}
      existing={asset ? { name: asset.name, remove: () => deleteAsset(asset.id) } : undefined}
      onClose={onClose}
      dirty={isDirty}
      onSubmit={(attempt) =>
        handleSubmit((values) =>
          attempt(() => saveAsset({ id: asset?.id ?? newId(), profileId: asset?.profileId ?? PROFILE_ID, ...values })),
        )()
      }
    >
      {!asset && (
        <Presets
          options={assetPresets()}
          current={name}
          onPick={(preset) => {
            // Focus first: reset forgets the inputs until the next render.
            setFocus('balance')
            reset({ ...preset, balance: getValues('balance') }, { keepDefaultValues: true })
          }}
        />
      )}
      <div className="mt-5 space-y-4">
        <Field label={t('Name', 'Nama')} error={errors.name?.message} maxLength={60} {...register('name')} />
        <Field label={locked ? t('Current market value (RM)', 'Nilai pasaran semasa (RM)') : t('Current balance or value (RM)', 'Baki atau nilai semasa (RM)')} error={errors.balance?.message} amount {...register('balance')} />
        {epf && (
          <Field label={t('Akaun Persaraan balance (RM)', 'Baki Akaun Persaraan (RM)')} hint={t('Optional, for the EPF savings check. It’s part of your total, shown in the KWSP i-Akaun app.', 'Pilihan, untuk semakan simpanan KWSP. Ia sebahagian daripada jumlah baki anda, dan dipaparkan dalam aplikasi KWSP i-Akaun.')} error={errors.epfRetirement?.message} amount {...register('epfRetirement')} />
        )}
        {locked ? (
          // Not registered, so the form keeps the real choices in case the name changes.
          <>
            <Check key="liquid-off" label={t('Liquid', 'Cair')} hint={t('Off, because a car or property takes time to sell.', 'Dimatikan, kerana kereta atau hartanah mengambil masa untuk dijual.')} checked={false} readOnly disabled />
            <Check key="investment-off" label={t('Count towards retirement', 'Kira untuk persaraan')} hint={t('Off, because only savings and investments count.', 'Dimatikan, kerana hanya simpanan dan pelaburan dikira.')} checked={false} readOnly disabled />
          </>
        ) : (
          <>
            <Check key="liquid" label={t('Liquid', 'Cair')} hint={t('You could turn it into cash within days.', 'Boleh ditukar kepada tunai dalam beberapa hari.')} {...register('liquid')} />
            <Check key="investment" label={t('Count towards retirement', 'Kira untuk persaraan')} hint={t('For savings and investments that grow.', 'Untuk simpanan dan pelaburan yang berkembang.')} {...register('investment')} />
          </>
        )}
        {investment && !locked && (
          <div className="space-y-4 border-l-2 border-line pl-4">
            <Field label={t('Average return a year (%)', 'Purata pulangan setahun (%)')} hint={t('Use the latest dividend or profit rate you know.', 'Guna kadar dividen atau keuntungan terkini yang anda tahu.')} info={returnInfo(name)} error={errors.annualReturn?.message} inputMode="decimal" {...register('annualReturn')} />
            {epf && (
              <Check
                label={t('Work out my monthly contribution from salary', 'Kira caruman bulanan saya daripada gaji')}
                hint={
                  profile
                    ? t(`Your share plus your employer’s: ${money(monthlyContribution({ monthlyContribution: 'epf' }, profile))} a month.`, `Bahagian anda dan majikan: ${money(monthlyContribution({ monthlyContribution: 'epf' }, profile))} sebulan.`)
                    : t('Your share plus your employer’s. Add your salary in Profile to see the amount.', 'Bahagian anda dan majikan. Masukkan gaji anda dalam Profil untuk melihat jumlahnya.')
                }
                {...register('fromSalary')}
              />
            )}
            {!(epf && fromSalary) && (
              <Field label={t('Monthly contribution (RM)', 'Caruman bulanan (RM)')} error={errors.monthlyContribution?.message} amount {...register('monthlyContribution')} />
            )}
          </div>
        )}
      </div>
    </FormDialog>
  )
}
