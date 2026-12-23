import { X } from 'lucide-react'
import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { addFormEntry, removeFormEntry } from '../formHistory'
import { t } from '../language'
import { dangerButton, dangerPlainButton, plainButton, primaryButton } from '../ui'
import { lockPage } from './lockPage'

/** Runs a save or delete, then closes the dialog, or reports the failure. */
type Attempt = (action: () => Promise<unknown>) => Promise<void>

interface Props {
  title: string
  submitLabel: string
  onSubmit: (attempt: Attempt) => void
  onClose: () => void
  /** Whether anything was typed or changed. */
  dirty: boolean
  /** Present when editing something that can be deleted. */
  existing?: { name: string; remove: () => Promise<unknown> }
  children: ReactNode
}

export function FormDialog({ title, submitLabel, onSubmit, onClose, dirty, existing, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [confirming, setConfirming] = useState(false)
  const [discarding, setDiscarding] = useState(false)
  const [failure, setFailure] = useState('')
  const closed = useRef(false)

  useEffect(() => {
    // Locked first, because opening moves focus and can scroll the page.
    const unlock = lockPage()
    if (!dialog.current?.open) dialog.current?.showModal()
    return unlock
  }, [])

  // Closing the element first lets the browser return focus to the button that opened it.
  // The 'close' event can arrive late and swallow the next click, so it isn't used.
  const finish = () => {
    if (closed.current) return
    closed.current = true
    dialog.current?.close()
    onClose()
  }
  const close = () => {
    removeFormEntry()
    finish()
  }

  /** For Back and Esc, which are easy to press by accident. A second press closes the form. */
  const shouldAsk = dirty && !discarding
  const back = useRef(() => {})
  useEffect(() => {
    back.current = () => {
      if (!shouldAsk) return finish()
      addFormEntry()
      setDiscarding(true)
    }
  })
  useEffect(() => {
    addFormEntry()
    const onBack = () => back.current()
    addEventListener('popstate', onBack)
    return () => removeEventListener('popstate', onBack)
  }, [])

  const attempt: Attempt = async (action) => {
    try {
      await action()
      close()
    } catch {
      setFailure(t('That didn’t save. Your browser may be out of space or blocking storage.', 'Tidak dapat disimpan. Pelayar anda mungkin kehabisan ruang atau menyekat storan.'))
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        // Some browsers close the dialog on a repeated Back whatever we answer.
        if (shouldAsk && event.cancelable) setDiscarding(true)
        else close()
      }}
      className="mx-auto mt-auto mb-0 max-h-[92dvh] w-full max-w-none touch-pan-y touch-pinch-zoom overflow-x-hidden overscroll-contain rounded-t-2xl bg-card text-ink backdrop:bg-black/50 sm:my-auto sm:max-w-lg sm:rounded-2xl"
    >
      <form
        noValidate
        className="p-5 sm:p-6"
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit(attempt)
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id={titleId} className="min-w-0 text-xl font-bold tracking-tight break-words">{title}</h2>
          <button type="button" aria-label={t('Close', 'Tutup')} onClick={close} className="-mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-muted hover:text-ink">
            <X aria-hidden size={20} />
          </button>
        </div>

        {children}

        {failure && <p role="alert" className="mt-4 font-medium text-danger-ink">{failure}</p>}

        {discarding ? (
          <div ref={(element) => element?.scrollIntoView({ block: 'nearest' })} className="mt-6 border-t border-line pt-5">
            <p role="alert">{t('Close without saving? What you changed will be lost.', 'Tutup tanpa menyimpan? Perubahan anda akan hilang.')}</p>
            <div className="mt-3 flex justify-end gap-3">
              <button type="button" className={dangerPlainButton} onClick={close}>{t('Discard', 'Buang')}</button>
              <button type="button" autoFocus className={primaryButton} onClick={() => setDiscarding(false)}>{t('Keep editing', 'Teruskan')}</button>
            </div>
          </div>
        ) : existing && confirming ? (
          <div className="mt-6 border-t border-line pt-5">
            <p role="alert">{t(`Delete ${existing.name}? This can’t be undone.`, `Padam ${existing.name}? Ini tidak boleh dibatalkan.`)}</p>
            <div className="mt-3 flex justify-end gap-3">
              <button type="button" className={plainButton} onClick={() => setConfirming(false)}>{t('Keep it', 'Jangan padam')}</button>
              <button type="button" className={dangerButton} onClick={() => attempt(existing.remove)}>{t('Delete', 'Padam')}</button>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex items-center gap-3">
            {existing && (
              <button type="button" onClick={() => setConfirming(true)} className="min-h-11 cursor-pointer font-semibold text-danger-ink hover:underline">{t('Delete', 'Padam')}</button>
            )}
            <button type="button" className={`${plainButton} ml-auto`} onClick={close}>{t('Cancel', 'Batal')}</button>
            <button type="submit" className={primaryButton}>{submitLabel}</button>
          </div>
        )}
      </form>
    </dialog>
  )
}
