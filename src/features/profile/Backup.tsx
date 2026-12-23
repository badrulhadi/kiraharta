import { Download, Trash2, Upload } from 'lucide-react'
import { type ChangeEvent, useRef, useState } from 'react'
import { downloadBackup, forgetLastBackup, lastBackup, readBackup } from '../../data/backup'
import { type Records, replaceRecords } from '../../data/db'
import { forgetGuide } from '../../data/guide'
import { fullDate } from '../../format'
import { card, dangerButton, dangerPlainButton, plainButton, primaryButton } from '../../ui'

const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? '' : 's'}`
const list = new Intl.ListFormat('en-GB')
/** Names only what is there, such as "3 assets and your profile". */
const describe = ({ profile, assets, loans }: Records) =>
  list.format([
    ...(assets.length ? [count(assets.length, 'asset')] : []),
    ...(loans.length ? [count(loans.length, 'loan')] : []),
    ...(profile ? ['your profile'] : []),
  ]) || 'no records'

const reveal = (element: HTMLElement | null) => element?.scrollIntoView({ block: 'nearest' })

const isEmpty = ({ profile, assets, loans }: Records) => !profile && assets.length + loans.length === 0

export function Backup({ records, onReplaced }: { records: Records; onReplaced: () => void }) {
  const picker = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<{ records: Records; createdAt: Date | null } | null>(null)
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null)
  const [clearing, setClearing] = useState(false)
  const empty = isEmpty(records)
  const last = lastBackup()

  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    setPending(null)
    setClearing(false)
    setMessage(null)
    const result = file.size > 5_000_000 ? null : readBackup(await file.text().catch(() => ''), new Date())
    // Cleared so choosing the same file again still counts as a change.
    input.value = ''
    if (result?.ok) setPending(result)
    else setMessage({ text: result?.reason ?? 'That file is too large to be a backup.', bad: true })
  }

  const restore = async () => {
    if (!pending) return
    try {
      await replaceRecords(pending.records)
      onReplaced()
      setMessage({ text: `Restored ${describe(pending.records)}.` })
    } catch {
      setMessage({ text: 'Restoring failed. Your existing data is unchanged.', bad: true })
    }
    setPending(null)
  }

  const clear = async () => {
    try {
      await replaceRecords({ profile: null, assets: [], loans: [] })
      forgetLastBackup()
      forgetGuide()
      onReplaced()
      setMessage({ text: 'All data cleared.' })
    } catch {
      setMessage({ text: 'Clearing failed. Your data is unchanged.', bad: true })
    }
    setClearing(false)
  }

  return (
    <section aria-labelledby="backup" className={`${card} min-w-0`}>
      <h2 id="backup" className="scroll-mt-6 text-lg font-bold tracking-tight">Backup</h2>
      <p className="mt-1 text-muted">Everything is kept in this browser only. Clearing its data deletes it all, so keep a backup file.</p>
      <p className="mt-3 font-medium">{last ? `Last backup: ${fullDate(last)}` : 'No backup made yet'}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          className={primaryButton}
          disabled={empty}
          onClick={() => {
            downloadBackup(records)
            setMessage({ text: 'Backup file sent to your downloads.' })
          }}
        >
          <Download aria-hidden size={18} /> Back up
        </button>
        <button type="button" className={plainButton} onClick={() => picker.current?.click()}>
          <Upload aria-hidden size={18} /> Restore
        </button>
        <input ref={picker} type="file" accept=".json,application/json" aria-label="Backup file" hidden onChange={pick} />
      </div>

      {pending && (
        <div ref={reveal} role="alert" className="mt-4 scroll-mb-28 rounded-xl border border-line p-4">
          <p>
            This backup{pending.createdAt && ` from ${fullDate(pending.createdAt)}`} has {describe(pending.records)}.
            {!empty && ` It will replace what you have now: ${describe(records)}. This can’t be undone.`}
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" className={plainButton} onClick={() => setPending(null)}>Cancel</button>
            <button type="button" className={empty ? primaryButton : dangerButton} onClick={restore}>{empty ? 'Restore' : 'Replace my data'}</button>
          </div>
        </div>
      )}
      <p role="status" className={`mt-4 empty:hidden ${message?.bad ? 'font-medium text-danger-ink' : ''}`}>{message?.text}</p>
      <p className="mt-4 text-sm text-muted">The file isn’t encrypted. Anyone who opens it can read your finances, so store it somewhere private.</p>

      <div className="mt-5 border-t border-line pt-5">
        {clearing ? (
          <div ref={reveal} role="alert" className="scroll-mb-28">
            <p className="font-medium">Clear all data?</p>
            <p className="mt-1">
              This deletes {describe(records)} from this browser. {last
                ? `Only a backup file can bring this back, and your last one was on ${fullDate(last)}.`
                : 'You haven’t made a backup, so you won’t be able to get this back.'}
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="button" className={plainButton} onClick={() => setClearing(false)}>Cancel</button>
              <button type="button" className={dangerButton} onClick={clear}>Clear all data</button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className={dangerPlainButton}
            disabled={empty}
            onClick={() => {
              setPending(null)
              setMessage(null)
              setClearing(true)
            }}
          >
            <Trash2 aria-hidden size={18} /> Clear all data
          </button>
        )}
      </div>
    </section>
  )
}
