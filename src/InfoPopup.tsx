import { ExternalLink } from 'lucide-react'
import { type ReactNode, useId } from 'react'
import { t } from './language'
import { plainButton, primaryButton } from './ui'

export interface Info {
  title: string
  text: string
  /** Smaller print, such as when figures were last checked. */
  note?: string
  /** Another website, opened in a new tab. */
  link?: { url: string; text: string }
}

interface Props extends Info {
  /** Names the button when its content is only an icon. */
  label?: string
  className: string
  /** Shown below the text. */
  details?: ReactNode
  /** What the button shows. */
  children: ReactNode
}

/** Headed paragraphs for a pop-up's `details`. */
export function Explanation({ parts }: { parts: [heading: string, text: string][] }) {
  return (
    <dl>
      {parts.map(([heading, text]) => (
        <div key={heading} className="mt-4">
          <dt className="font-semibold">{heading}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  )
}

/** A button that opens a short explanation. The browser closes it on Esc or a tap outside. */
export function InfoPopup({ title, text, note, link, details, label, className, children }: Props) {
  const id = useId()
  return (
    <>
      <button type="button" popoverTarget={id} aria-label={label} className={`cursor-pointer ${className}`}>{children}</button>
      <div id={id} popover="auto" role="dialog" aria-labelledby={`${id}-title`} className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] overscroll-contain max-w-sm rounded-2xl bg-card p-5 text-ink backdrop:bg-black/50">
        <h3 id={`${id}-title`} className="text-lg font-bold tracking-tight">{title}</h3>
        <p className="mt-2">{text}</p>
        {details}
        {note && <p className="mt-2 text-sm text-muted">{note}</p>}
        <div className="mt-4 flex flex-wrap gap-3">
          {link && (
            <a href={link.url} target="_blank" rel="noopener noreferrer" className={primaryButton}>
              {link.text} <ExternalLink aria-hidden size={16} /><span className="sr-only">{t('(opens in a new tab)', '(dibuka dalam tab baharu)')}</span>
            </a>
          )}
          <button type="button" popoverTarget={id} popoverTargetAction="hide" className={plainButton}>{t('Close', 'Tutup')}</button>
        </div>
      </div>
    </>
  )
}
