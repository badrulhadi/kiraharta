import { Minus, Plus } from 'lucide-react'
import { type ChangeEvent, type KeyboardEvent, useId, useState } from 'react'
import { t } from '../language'
import { groupInput } from './fields'

interface Props {
  label: string
  value: number
  /** What an empty box goes back to. */
  fallback: number
  min: number
  max: number
  step: number
  prefix?: string
  suffix?: string
  /** The number as typed in the box, and back. `read` gives null while it isn't a number. */
  show: (value: number) => string
  read: (text: string) => number | null
  onChange: (value: number) => void
}

/** A number box with buttons for small changes. It applies valid numbers while typing, and corrects the rest on leaving. */
export function Stepper({ label, value, fallback, min, max, step, prefix, suffix, show, read, onChange }: Props) {
  const id = useId()
  /** What is being typed, and the value it goes with. */
  const [typing, setTyping] = useState<{ text: string; value: number } | null>(null)
  // Dropped once the value changes elsewhere, such as by Reset.
  const draft = typing?.value === value ? typing.text : null
  const text = draft ?? show(value)
  const limit = (n: number) => Math.min(max, Math.max(min, n))

  const change = (by: number) => {
    setTyping(null)
    // Rounded, because adding 0.005 repeatedly drifts.
    onChange(limit(Number((value + by).toFixed(4))))
  }
  const type = (event: ChangeEvent<HTMLInputElement>) => {
    groupInput(event)
    const typed = read(event.target.value)
    // Half-typed numbers can be out of range: 58 starts as 5.
    const valid = typed !== null && typed === limit(typed)
    setTyping({ text: event.target.value, value: valid ? typed : value })
    if (valid) onChange(typed)
  }
  const leave = () => {
    if (draft === null) return
    const typed = read(draft)
    onChange(typed !== null ? limit(typed) : draft.trim() ? value : fallback)
    setTyping(null)
  }
  const press = (event: KeyboardEvent) => {
    if (event.key === 'Enter') return leave()
    const by = { ArrowUp: step, ArrowDown: -step }[event.key]
    if (by === undefined) return
    event.preventDefault()
    change(by)
  }

  // Not disabled at a limit, which would drop keyboard focus.
  const button = 'grid w-9 shrink-0 cursor-pointer touch-manipulation place-items-center text-accent-ink hover:bg-accent-soft aria-disabled:cursor-default aria-disabled:text-axis aria-disabled:hover:bg-transparent'
  return (
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">
      {/* The box moves below the label when there is no room beside it. */}
      <label id={`${id}-label`} htmlFor={id} className="min-w-0 flex-1 basis-24 font-medium">{label}</label>
      <div className="flex h-9 w-40 shrink-0 overflow-hidden rounded-lg border border-axis focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-own">
        <button type="button" aria-label={t(`Less: ${label}`, `Kurangkan: ${label}`)} aria-disabled={value <= min} onClick={() => change(-step)} className={button}><Minus aria-hidden size={16} /></button>
        {/* A label, so tapping anywhere in the middle starts typing. */}
        <label htmlFor={id} className="flex min-w-0 flex-1 cursor-text items-center justify-center gap-1 border-x border-line font-semibold tabular-nums">
          {prefix && <span aria-hidden className="text-sm">{prefix}</span>}
          <input
            id={id}
            inputMode="decimal"
            autoComplete="off"
            aria-labelledby={`${id}-label`}
            value={text}
            // As wide as its text, so the unit stays beside the number. `size` is for browsers without field-sizing.
            size={Math.max(1, text.length)}
            onChange={type}
            onFocus={(event) => event.target.select()}
            onBlur={leave}
            onKeyDown={press}
            className="field-sizing-content max-w-full min-w-[1ch] bg-transparent text-center text-base outline-none"
          />
          {suffix && <span aria-hidden className="text-sm">{suffix}</span>}
        </label>
        <button type="button" aria-label={t(`More: ${label}`, `Tambah: ${label}`)} aria-disabled={value >= max} onClick={() => change(step)} className={button}><Plus aria-hidden size={16} /></button>
      </div>
    </div>
  )
}
