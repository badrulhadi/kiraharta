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
import { type AssetForm, assetSchema, emptyForm, isCarOrProperty, isEpf, presets, returnInfo, toForm } from './assetForm'

export function AssetDialog({ asset, profile, onClose }: { asset: Asset | null; profile: Profile | null; onClose: () => void }) {
  const { register, handleSubmit, watch, reset, getValues, setFocus, formState } = useForm<AssetForm, unknown, z.output<typeof assetSchema>>({
    resolver: zodResolver(assetSchema),
    defaultValues: asset ? toForm(asset) : emptyForm,
  })
  const { errors } = formState
  const [name, investment, fromSalary] = watch(['name', 'investment', 'fromSalary'])
  const epf = isEpf(name)
  const locked = isCarOrProperty(name)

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
        <Field label={locked ? 'Current market value (RM)' : 'Current balance or value (RM)'} error={errors.balance?.message} inputMode="decimal" {...register('balance')} />
        {locked ? (
          // Not registered, so the form keeps the real choices in case the name changes.
          <>
            <Check key="liquid-off" label="Liquid" hint="Off, because a car or property takes time to sell." checked={false} readOnly disabled />
            <Check key="investment-off" label="Count towards retirement" hint="Off, because only savings and investments count." checked={false} readOnly disabled />
          </>
        ) : (
          <>
            <Check key="liquid" label="Liquid" hint="You could turn it into cash within days." {...register('liquid')} />
            <Check key="investment" label="Count towards retirement" hint="For savings and investments that grow." {...register('investment')} />
          </>
        )}
        {investment && !locked && (
          <div className="space-y-4 border-l-2 border-line pl-4">
            <Field label="Average return a year (%)" hint="Use the latest dividend or profit rate you know." info={returnInfo(name)} error={errors.annualReturn?.message} inputMode="decimal" {...register('annualReturn')} />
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
