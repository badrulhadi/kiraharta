import { Info } from 'lucide-react'
import { type InputHTMLAttributes, type Ref, useId } from 'react'
import { InfoPopup } from '../InfoPopup'

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string; ref?: Ref<HTMLInputElement> }

/** Longer background for a field, opened from an info button. */
interface FieldInfo { title: string; text: string }

export function Field({ label, hint, error, info, ...input }: InputProps & { info?: FieldInfo }) {
  const id = useId()
  return (
    <div>
      <div className="flex items-center">
        <label htmlFor={id} className="font-medium">{label}</label>
        {info && (
          // Negative margins keep a finger-sized target without making the row taller.
          <InfoPopup title={info.title} text={info.text} label={`About ${label}`} className="-my-3 grid size-11 place-items-center rounded-lg text-muted hover:text-ink">
            <Info aria-hidden size={18} />
          </InfoPopup>
        )}
      </div>
      <input
        autoComplete="off"
        {...input}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={`${id}-note`}
        className="mt-1.5 block min-h-11 w-full rounded-lg border border-axis bg-card px-3 text-base aria-invalid:border-danger"
      />
      <p id={`${id}-note`} className={`mt-1 text-sm empty:hidden ${error ? 'text-danger-ink' : 'text-muted'}`}>{error ?? hint}</p>
    </div>
  )
}

/** A checkbox or radio button with an explanation. */
export function Check({ label, hint, type = 'checkbox', ...input }: InputProps) {
  const id = useId()
  return (
    <div className="flex gap-3">
      <input {...input} id={id} type={type} aria-describedby={`${id}-note`} className="mt-0.5 size-5 shrink-0 cursor-pointer accent-action" />
      <div>
        <label htmlFor={id} className="cursor-pointer font-medium">{label}</label>
        <p id={`${id}-note`} className="text-sm text-muted">{hint}</p>
      </div>
    </div>
  )
}

export function Presets<T extends { name: string }>({ options, current, onPick }: { options: T[]; current: string; onPick: (option: T) => void }) {
  return (
    <fieldset className="mt-3">
      <legend className="mb-2 text-sm text-muted">Pick one to fill in typical settings, or type your own</legend>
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
