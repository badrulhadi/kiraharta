import { ChevronRight, Circle, CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { isEmpty, type Records } from '../../data/db'
import { readLocal, saveLocal } from '../../data/local'
import { t } from '../../language'
import { card } from '../../ui'

type Destination = 'Assets' | 'Loans' | 'Profile'

const link = 'inline-flex min-h-11 cursor-pointer items-center font-medium text-accent-ink underline underline-offset-4'

/** Guides a new user through the first steps. Overview decides when to show it. */
export function GetStarted({ records, onGo, onHide }: {
  records: Records
  onGo: (screen: Destination, section?: string) => void
  onHide: () => void
}) {
  const { profile, assets, loans } = records
  const [noLoans, setNoLoans] = useState(() => readLocal('no-loans') !== null)
  const steps: { screen: Destination; title: string; text: string; done: boolean }[] = [
    { screen: 'Assets', title: t('Add what you own', 'Tambah harta anda'), text: t('EPF, ASB, savings, house or car', 'KWSP, ASB, simpanan, rumah atau kereta'), done: assets.length > 0 },
    { screen: 'Loans', title: t('Add what you owe', 'Tambah hutang anda'), text: t('PTPTN, car or home loan', 'PTPTN, pinjaman kereta atau rumah'), done: loans.length > 0 || noLoans },
    { screen: 'Profile', title: t('Set up your profile', 'Lengkapkan profil anda'), text: t('Age, salary and expenses, for your health scores and retirement', 'Umur, gaji dan perbelanjaan, untuk skor kesihatan kewangan dan persaraan'), done: profile !== null },
  ]

  return (
    <section aria-labelledby="get-started" className={`${card} mb-4 xl:mb-5`}>
      <h2 id="get-started" className="text-lg font-bold tracking-tight">{t('Get started', 'Mula di sini')}</h2>
      <p className="mt-1 text-muted">{t('See your net worth and financial health in a few minutes.', 'Lihat nilai bersih kekayaan dan kesihatan kewangan anda dalam beberapa minit.')}</p>
      <ol className="mt-3">
        {steps.map(({ screen, title, text, done }) => (
          <li key={screen} className="border-t border-line">
            {done ? (
              <p className="flex min-h-11 items-center gap-3 py-3 text-muted">
                <CircleCheck aria-hidden size={22} className="shrink-0 text-good" />
                <span>{title}<span className="sr-only">{t(', done', ', selesai')}</span></span>
              </p>
            ) : (
              <button type="button" onClick={() => onGo(screen)} className="flex w-full cursor-pointer items-center gap-3 py-3 text-left hover:text-accent-ink">
                <Circle aria-hidden size={22} className="shrink-0 text-muted" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{title}</span>
                  <span className="block text-sm text-muted">{text}</span>
                </span>
                <ChevronRight aria-hidden size={18} className="shrink-0 text-muted" />
              </button>
            )}
            {screen === 'Loans' && !done && (
              <button
                type="button"
                className={`${link} -mt-2 mb-1 ml-[2.125rem] text-sm`}
                onClick={() => {
                  saveLocal('no-loans', 'yes')
                  setNoLoans(true)
                }}
              >
                {t('I have no loans', 'Saya tiada pinjaman')}
              </button>
            )}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-x-6 border-t border-line pt-2 text-sm">
        {isEmpty(records) && (
          <p className="flex flex-wrap items-center gap-x-1.5 text-muted">
            {t('Used Kira Harta before?', 'Pernah guna Kira Harta?')}
            <button type="button" className={link} onClick={() => onGo('Profile', 'backup')}>{t('Restore a backup', 'Pulihkan sandaran')}</button>
          </p>
        )}
        <button type="button" className={link} onClick={onHide}>{t('Hide this', 'Sembunyikan')}</button>
      </div>
    </section>
  )
}
