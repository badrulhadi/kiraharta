import { type ReactNode, useId } from 'react'
import { plainButton } from './ui'

interface Props {
  title: string
  text: string
  /** Names the button when its content is only an icon. */
  label?: string
  className: string
  /** What the button shows. */
  children: ReactNode
}

/** A button that opens a short explanation. The browser closes it on Esc or a tap outside. */
export function InfoPopup({ title, text, label, className, children }: Props) {
  const id = useId()
  return (
    <>
      <button type="button" popoverTarget={id} aria-label={label} className={`cursor-pointer ${className}`}>{children}</button>
      <div id={id} popover="auto" role="dialog" aria-labelledby={`${id}-title`} className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-card p-5 text-ink backdrop:bg-black/50">
        <h3 id={`${id}-title`} className="text-lg font-bold tracking-tight">{title}</h3>
        <p className="mt-2">{text}</p>
        <button type="button" popoverTarget={id} popoverTargetAction="hide" className={`${plainButton} mt-4`}>Close</button>
      </div>
    </>
  )
}
