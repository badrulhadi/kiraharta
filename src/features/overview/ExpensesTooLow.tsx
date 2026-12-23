import { t } from '../../language'
import { card, primaryButton } from '../../ui'

/** Shown instead of a retirement projection, which would look far too good. */
export function ExpensesTooLow({ onGo }: { onGo: (screen: 'Profile') => void }) {
  return (
    <section aria-labelledby="expenses-too-low" className={`${card} self-start`}>
      <h2 id="expenses-too-low" className="text-lg font-bold tracking-tight">{t('Check your monthly expenses', 'Semak perbelanjaan bulanan anda')}</h2>
      <p className="mt-1 mb-4 max-w-prose text-muted">{t('Your loan instalments take up all of them. Include everything you spend, so your retirement can be projected.', 'Ansuran pinjaman menggunakan kesemuanya. Masukkan semua yang anda belanjakan supaya persaraan anda boleh diunjurkan.')}</p>
      <button type="button" className={primaryButton} onClick={() => onGo('Profile')}>{t('Go to Profile', 'Pergi ke Profil')}</button>
    </section>
  )
}
