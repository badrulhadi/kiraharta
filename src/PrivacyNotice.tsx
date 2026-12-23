import { LockKeyhole } from 'lucide-react'
import { Explanation, InfoPopup } from './InfoPopup'
import { t } from './language'

/** Shown on every screen. Keep it true: change it whenever the app saves, sends or loads something new. */
export function PrivacyNotice() {
  const points: [heading: string, text: string][] = [
    [
      t('It stays in this browser', 'Kekal dalam pelayar ini'),
      t(
        'Everything is calculated and saved here. Anyone who can use this browser can see it.',
        'Semuanya dikira dan disimpan di sini. Sesiapa yang boleh menggunakan pelayar ini boleh melihatnya.',
      ),
    ],
    [
      t('Keep a backup', 'Buat sandaran'),
      t(
        'Clearing the browser’s data deletes everything. The backup file isn’t encrypted, so keep it somewhere private.',
        'Mengosongkan data pelayar akan memadam semuanya. Fail sandaran tidak disulitkan, jadi simpan di tempat yang selamat.',
      ),
    ],
    [
      t('We only count visits', 'Kami hanya mengira lawatan'),
      t(
        'Cloudflare counts them for us: the page, where you came from, your country, device and browser, and loading speed. No ads or cookies.',
        'Cloudflare mengiranya untuk kami: halaman, dari mana anda datang, negara, peranti dan pelayar anda, serta kelajuan dimuatkan. Tiada iklan atau kuki.',
      ),
    ],
  ]
  return (
    <InfoPopup
      title={t('Your data stays with you', 'Data anda kekal dengan anda')}
      text={t('There is no account, and nothing you enter is sent to us.', 'Tiada akaun diperlukan, dan apa yang anda masukkan tidak dihantar kepada kami.')}
      details={<Explanation parts={points} />}
      className="mb-2 flex min-h-11 items-center gap-2 text-left text-sm text-muted hover:text-ink"
    >
      <LockKeyhole aria-hidden size={16} className="shrink-0 text-accent-ink" />
      <span className="underline decoration-line underline-offset-4">{t('Private: we never see your data', 'Peribadi: kami tidak melihat data anda')}</span>
    </InfoPopup>
  )
}
