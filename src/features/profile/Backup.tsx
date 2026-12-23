import { Download, Trash2, Upload } from 'lucide-react'
import { type ChangeEvent, useRef, useState } from 'react'
import { downloadBackup, lastBackup, readBackup } from '../../data/backup'
import { isEmpty, type Records, replaceRecords } from '../../data/db'
import { forgetLocal } from '../../data/local'
import { fullDate, list } from '../../format'
import { t } from '../../language'
import { card, dangerButton, dangerPlainButton, plainButton, primaryButton } from '../../ui'

const count = (n: number, noun: string, malay: string) => t(`${n} ${noun}${n === 1 ? '' : 's'}`, `${n} ${malay}`)
/** Names only what is there, such as "3 assets and your profile". */
const describe = ({ profile, assets, loans }: Records) =>
  list([
    ...(assets.length ? [count(assets.length, 'asset', 'aset')] : []),
    ...(loans.length ? [count(loans.length, 'loan', 'pinjaman')] : []),
    ...(profile ? [t('your profile', 'profil anda')] : []),
  ]) || t('no records', 'tiada rekod')

const reveal = (element: HTMLElement | null) => element?.scrollIntoView({ block: 'nearest' })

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
    else setMessage({ text: result?.reason ?? t('That file is too large to be a backup.', 'Fail itu terlalu besar untuk menjadi sandaran.'), bad: true })
  }

  const restore = async () => {
    if (!pending) return
    try {
      await replaceRecords(pending.records)
      onReplaced()
      setMessage({ text: t(`Restored ${describe(pending.records)}.`, `${describe(pending.records)} telah dipulihkan.`) })
    } catch {
      setMessage({ text: t('Restoring failed. Your existing data is unchanged.', 'Pemulihan gagal. Data sedia ada anda tidak berubah.'), bad: true })
    }
    setPending(null)
  }

  const clear = async () => {
    try {
      await replaceRecords({ profile: null, assets: [], loans: [] })
      // The theme and language stay, because they aren't about the user's data.
      forgetLocal('last-backup', 'guide-hidden', 'no-loans')
      onReplaced()
      setMessage({ text: t('All data cleared.', 'Semua data telah dikosongkan.') })
    } catch {
      setMessage({ text: t('Clearing failed. Your data is unchanged.', 'Gagal dikosongkan. Data anda tidak berubah.'), bad: true })
    }
    setClearing(false)
  }

  return (
    <section aria-labelledby="backup" className={`${card} min-w-0`}>
      <h2 id="backup" className="scroll-mt-6 text-lg font-bold tracking-tight">{t('Backup', 'Sandaran')}</h2>
      <p className="mt-1 text-muted">{t('Everything is kept in this browser only. Clearing its data deletes it all, so keep a backup file.', 'Semuanya disimpan dalam pelayar ini sahaja. Mengosongkan data pelayar akan memadam semuanya, jadi simpanlah fail sandaran.')}</p>
      <p className="mt-3 font-medium">{last ? t(`Last backup: ${fullDate(last)}`, `Sandaran terakhir: ${fullDate(last)}`) : t('No backup made yet', 'Belum ada sandaran')}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          className={primaryButton}
          disabled={empty}
          onClick={() => {
            downloadBackup(records)
            setMessage({ text: t('Backup file sent to your downloads.', 'Fail sandaran dihantar ke folder muat turun anda.') })
          }}
        >
          <Download aria-hidden size={18} /> {t('Back up', 'Buat sandaran')}
        </button>
        <button type="button" className={plainButton} onClick={() => picker.current?.click()}>
          <Upload aria-hidden size={18} /> {t('Restore', 'Pulihkan')}
        </button>
        <input ref={picker} type="file" accept=".json,application/json" aria-label={t('Backup file', 'Fail sandaran')} hidden onChange={pick} />
      </div>

      {pending && (
        <div ref={reveal} role="alert" className="mt-4 scroll-mb-28 rounded-xl border border-line p-4">
          <p>
            {t(
              `This backup${pending.createdAt ? ` from ${fullDate(pending.createdAt)}` : ''} has ${describe(pending.records)}.`,
              `Sandaran ini${pending.createdAt ? ` bertarikh ${fullDate(pending.createdAt)}` : ''} mengandungi ${describe(pending.records)}.`,
            )}
            {!empty && t(
              ` It will replace what you have now: ${describe(records)}. This can’t be undone.`,
              ` Ia akan menggantikan apa yang anda ada sekarang: ${describe(records)}. Ini tidak boleh dibatalkan.`,
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" className={plainButton} onClick={() => setPending(null)}>{t('Cancel', 'Batal')}</button>
            <button type="button" className={empty ? primaryButton : dangerButton} onClick={restore}>{empty ? t('Restore', 'Pulihkan') : t('Replace my data', 'Gantikan data saya')}</button>
          </div>
        </div>
      )}
      <p role="status" className={`mt-4 empty:hidden ${message?.bad ? 'font-medium text-danger-ink' : ''}`}>{message?.text}</p>
      <p className="mt-4 text-sm text-muted">{t('The file isn’t encrypted. Anyone who opens it can read your finances, so store it somewhere private.', 'Fail ini tidak disulitkan. Sesiapa yang membukanya boleh membaca kewangan anda, jadi simpan di tempat yang selamat.')}</p>

      <div className="mt-5 border-t border-line pt-5">
        {clearing ? (
          <div ref={reveal} role="alert" className="scroll-mb-28">
            <p className="font-medium">{t('Clear all data?', 'Kosongkan semua data?')}</p>
            <p className="mt-1">
              {t(`This deletes ${describe(records)} from this browser.`, `Ini memadam ${describe(records)} daripada pelayar ini.`)}{' '}
              {last
                ? t(`Only a backup file can bring this back, and your last one was on ${fullDate(last)}.`, `Hanya fail sandaran boleh memulihkannya, dan sandaran terakhir anda pada ${fullDate(last)}.`)
                : t('You haven’t made a backup, so you won’t be able to get this back.', 'Anda belum membuat sandaran, jadi data ini tidak boleh dipulihkan.')}
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="button" className={plainButton} onClick={() => setClearing(false)}>{t('Cancel', 'Batal')}</button>
              <button type="button" className={dangerButton} onClick={clear}>{t('Clear all data', 'Kosongkan semua data')}</button>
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
            <Trash2 aria-hidden size={18} /> {t('Clear all data', 'Kosongkan semua data')}
          </button>
        )}
      </div>
    </section>
  )
}
