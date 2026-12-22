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
import { type AssetForm, assetSchema, emptyForm, isEpf, presets, toForm } from './assetForm'

export function AssetDialog({ asset, profile, onClose }: { asset: Asset | null; profile: Profile | null; onClose: () => void }) {
  const { register, handleSubmit, watch, reset, getValues, setFocus, formState } = useForm<AssetForm, unknown, z.output<typeof assetSchema>>({
    resolver: zodResolver(assetSchema),
    defaultValues: asset ? toForm(asset) : emptyForm,
  })
  const { errors } = formState
  const [name, investment, fromSalary] = watch(['name', 'investment', 'fromSalary'])
  const epf = isEpf(name)

  useEffect(() => {
    // Updating a balance is the usual reason to open an existing asset.
    if (asset) setFocus('balance', { shouldSelect: true })
  }, [asset, setFocus])

  return (
    <FormDialog
      title={asset ? `Edit ${asset.name}` : 'Add asset'}
      submitLabel={asset ? 'Save' : 'Add asset'}
      existing={asset ? { name: asset.name, remove: () => deleteAsset(asset.id) } : undefined}
      onClose={onClose}
      onSubmit={(attempt) =>
        handleSubmit((values) =>
          attempt(() => saveAsset({ id: asset?.id ?? newId(), profileId: asset?.profileId ?? PROFILE_ID, ...values })),
        )()
      }
    >
      {!asset && (
        <Presets
          options={presets}
          current={name}
          onPick={(preset) => {
            // Focus first: reset forgets the inputs until the next render.
            setFocus('balance')
            reset({ ...preset, balance: getValues('balance') })
          }}
        />
      )}
      <div className="mt-5 space-y-4">
        <Field label="Name" error={errors.name?.message} maxLength={60} {...register('name')} />
        <Field label="Current balance or value (RM)" error={errors.balance?.message} inputMode="decimal" {...register('balance')} />
        <Check label="Liquid" hint="You could turn it into cash within days." {...register('liquid')} />
        <Check label="Count towards retirement" hint="For savings and investments that grow. Leave off for a car or home." {...register('investment')} />
        {investment && (
          <div className="space-y-4 border-l-2 border-line pl-4">
            <Field label="Average return a year (%)" hint="Use the latest dividend or profit rate you know." error={errors.annualReturn?.message} inputMode="decimal" {...register('annualReturn')} />
            {epf && (
              <Check
                label="Work out my monthly contribution from salary"
                hint={
                  profile
                    ? `Your share plus your employer’s: ${money(monthlyContribution({ monthlyContribution: 'epf' }, profile))} a month.`
                    : 'Your share plus your employer’s. Add your salary in Profile to see the amount.'
                }
                {...register('fromSalary')}
              />
            )}
            {!(epf && fromSalary) && (
              <Field label="Monthly contribution (RM)" error={errors.monthlyContribution?.message} inputMode="decimal" {...register('monthlyContribution')} />
            )}
          </div>
        )}
      </div>
    </FormDialog>
  )
}
