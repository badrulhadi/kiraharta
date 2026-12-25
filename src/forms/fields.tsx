import { Info } from 'lucide-react'
import { type ChangeEvent, type InputHTMLAttributes, type Ref, useId } from 'react'
import { type Info as FieldInfo, InfoPopup } from '../InfoPopup'
import { t } from '../language'
import { groupDigits, groupedCaret } from './parse'

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string; ref?: Ref<HTMLInputElement> }

/** Adds commas while typing, keeping the cursor beside the same digit. */
export function groupInput({ target, nativeEvent }: ChangeEvent<HTMLInputElement>) {
  const { value, selectionStart } = target
  const grouped = groupDigits(value)
  if (grouped === value) return
  target.value = grouped
  let caret = groupedCaret(value, selectionStart ?? value.length, grouped)
  // Deleting forwards over a comma puts it straight back, so step past it.
  if ((nativeEvent as InputEvent).inputType === 'deleteContentForward' && grouped[caret] === ',') caret++
  target.setSelectionRange(caret, caret)
}

/** `amount` is for ringgit, which gets thousands commas. `info` is longer background, opened from an info button. */
export function Field({ label, hint, error, info, amount, ...input }: InputProps & { info?: FieldInfo; amount?: boolean }) {
  const id = useId()
  return (
    <div>
      <div className="flex items-center">
        <label htmlFor={id} className="font-medium">{label}</label>
        {info && (
          // Negative margins keep a finger-sized target without making the row taller.
          <InfoPopup {...info} label={t(`About ${label}`, `Tentang ${label}`)} className="-my-3 grid size-11 place-items-center rounded-lg text-muted hover:text-ink">
            <Info aria-hidden size={18} />
          </InfoPopup>
        )}
      </div>
      <input
        autoComplete="off"
        {...input}
        {...(amount && {
          inputMode: 'decimal' as const,
          onChange: (event: ChangeEvent<HTMLInputElement>) => {
            groupInput(event)
            input.onChange?.(event)
          },
        })}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={`${id}-note`}
        className="mt-1.5 block min-h-11 w-full min-w-0 rounded-lg border border-axis bg-card px-3 py-2 text-base aria-invalid:border-danger"
      />
      <p id={`${id}-note`} className={`mt-1 text-sm empty:hidden ${error ? 'text-danger-ink' : 'text-muted'}`}>{error ?? hint}</p>
    </div>
  )
}

/** A checkbox or radio button with an explanation. */
export function Check({ label, hint, type = 'checkbox', ...input }: InputProps) {
  const id = useId()
  return (
    <div className="group flex gap-3">
      <input {...input} id={id} type={type} aria-describedby={`${id}-note`} className="mt-0.5 size-5 shrink-0 cursor-pointer accent-action disabled:cursor-default" />
      <div>
        <label htmlFor={id} className="cursor-pointer font-medium group-has-disabled:cursor-default group-has-disabled:text-muted">{label}</label>
        <p id={`${id}-note`} className="text-sm text-muted">{hint}</p>
      </div>
    </div>
  )
}

export function Presets<T extends { name: string }>({ options, current, onPick }: { options: T[]; current: string; onPick: (option: T) => void }) {
  return (
    <fieldset className="mt-3">
      <legend className="mb-2 text-sm text-muted">{t('Pick one to fill in typical settings, or type your own', 'Pilih satu untuk mengisi tetapan biasa, atau taip sendiri')}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.name}
            type="button"
            aria-pressed={current === option.name}
            onClick={() => onPick(option)}
            className="min-h-9 cursor-pointer rounded-full border border-line px-3 text-sm font-medium hover:border-axis aria-pressed:border-transparent aria-pressed:bg-accent-soft aria-pressed:text-accent-ink"
          >
            {option.name}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
