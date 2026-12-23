import { Smartphone } from 'lucide-react'
import { install, useInstallWay } from '../../install'
import { t } from '../../language'
import { card, primaryButton } from '../../ui'

/** Hidden once installed, and in browsers that can't install the app. */
export function Install() {
  const way = useInstallWay()
  if (!way) return null
  return (
    <section aria-labelledby="install" className={`${card} min-w-0`}>
      <h2 id="install" className="text-lg font-bold tracking-tight">{t('Install the app', 'Pasang aplikasi')}</h2>
      <p className="mt-1 text-muted">{t('Open Kira Harta from its own icon, without the browser around it.', 'Buka Kira Harta dari ikonnya sendiri, tanpa bingkai pelayar.')}</p>
      {way === 'button' && (
        <button type="button" className={`${primaryButton} mt-4`} onClick={install}>
          <Smartphone aria-hidden size={18} /> {t('Install', 'Pasang')}
        </button>
      )}
      {way === 'android' && (
        <p className="mt-3">
          {t('Open your browser’s menu, then choose', 'Buka menu pelayar anda, kemudian pilih')} <b>{t('Install app', 'Pasang apl (Install app)')}</b> {t('or', 'atau')}{' '}
          <b>{t('Add to Home screen', 'Tambah pada skrin Utama (Add to Home screen)')}</b>.
        </p>
      )}
      {way === 'iphone' ? (
        <ol className="mt-3 list-decimal space-y-1.5 pl-5">
          <li>{t('If you’ve added anything here, tap', 'Jika anda sudah memasukkan apa-apa di sini, tekan')} <b>{t('Back up', 'Buat sandaran')}</b> {t('above', 'di atas')}.</li>
          <li>{t('Tap your browser’s share button, then', 'Tekan butang kongsi pada pelayar anda, kemudian')} <b>{t('Add to Home Screen', 'Tambah ke Skrin Utama (Add to Home Screen)')}</b>.</li>
          <li>{t('Open the new app. It starts empty, so go to Profile and tap', 'Buka aplikasi baharu itu. Ia bermula kosong, jadi pergi ke Profil dan tekan')} <b>{t('Restore', 'Pulihkan')}</b>.</li>
        </ol>
      ) : (
        <p className="mt-4 text-sm text-muted">{t('Your data stays where it is. Clearing this browser’s data also clears the app’s.', 'Data anda kekal di tempatnya. Mengosongkan data pelayar ini turut mengosongkan data aplikasi.')}</p>
      )}
    </section>
  )
}
