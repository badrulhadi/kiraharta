import { Landmark, LayoutDashboard, TrendingUp, UserRound, WalletCards } from 'lucide-react'
import { Fragment, useRef } from 'react'
import { useRecords } from './data/db'
import { AssetsScreen } from './features/assets/AssetsScreen'
import { GrowthScreen } from './features/growth/GrowthScreen'
import { LoansScreen } from './features/loans/LoansScreen'
import { OverviewScreen } from './features/overview/OverviewScreen'
import { type ProfileDraft, ProfileScreen } from './features/profile/ProfileScreen'
import { t } from './language'
import { LanguageSwitch } from './LanguageSwitch'
import { PrivacyNotice } from './PrivacyNotice'
import { ThemeSwitch } from './ThemeSwitch'
import { useLanguage } from './useLanguage'
import { useScreen } from './useScreen'

const screens = [
  { id: 'Overview', icon: LayoutDashboard },
  { id: 'Assets', icon: WalletCards },
  { id: 'Loans', icon: Landmark },
  // features/retirement/RetirementScreen.tsx is hidden for now and can take a tab again later.
  { id: 'Growth', icon: TrendingUp },
  { id: 'Profile', icon: UserRound },
] as const

// Relative, so the app also works from a subfolder.
const logo = `${import.meta.env.BASE_URL}icon.svg`

const ids = screens.map(({ id }) => id)

const title = (id: (typeof ids)[number]) =>
  ({
    Overview: t('Overview', 'Ringkasan'), Assets: t('Assets', 'Aset'), Loans: t('Loans', 'Pinjaman'),
    Growth: t('Growth', 'Unjuran'), Profile: t('Profile', 'Profil'),
  })[id]

export function App() {
  const [screen, go] = useScreen(ids, 'Overview')
  const [language, setLanguage] = useLanguage()
  const records = useRecords()
  const profileDraft: ProfileDraft = useRef(null)

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[13.5rem_1fr]">
      <nav
        aria-label={t('Main', 'Utama')}
        className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] lg:sticky lg:top-0 lg:h-dvh lg:border-t-0 lg:border-r lg:p-4"
      >
        <p className="hidden items-center gap-2.5 px-2 pt-2 pb-7 text-xl font-bold tracking-tight lg:flex">
          <img src={logo} alt="" width={32} height={32} /> Kira Harta
        </p>
        <ul className="grid grid-cols-5 lg:block lg:space-y-1">
          {screens.map(({ id, icon: Icon }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => go(id)}
                aria-current={screen === id ? 'page' : undefined}
                className="flex w-full cursor-pointer flex-col items-center gap-1 py-2.5 text-xs font-medium text-muted hover:text-ink aria-[current=page]:text-accent-ink lg:flex-row lg:gap-3 lg:rounded-lg lg:px-3 lg:text-[0.9375rem] lg:aria-[current=page]:bg-accent-soft"
              >
                <Icon aria-hidden size={20} strokeWidth={1.9} />
                {title(id)}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <main className="mx-auto w-full max-w-6xl min-w-0 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:py-9">
        <header className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            {/* The sidebar shows the logo and name on large screens. */}
            <img src={logo} alt="" width={44} height={44} className="shrink-0 lg:hidden" />
            <div>
              <p className="font-bold tracking-tight text-accent-ink lg:hidden">Kira Harta</p>
              <h1 className="text-2xl font-bold tracking-tight">{title(screen)}</h1>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <LanguageSwitch language={language} onChange={setLanguage} />
            <ThemeSwitch />
          </div>
        </header>
        <PrivacyNotice />
        {/* Starts the screen afresh, so messages already shown don't stay in the other language. */}
        <Fragment key={language}>
          {records === null ? (
            <p role="alert">{t('Your browser is blocking storage for this site, so nothing can be loaded or saved. Private browsing is a common cause.', 'Pelayar anda menyekat storan untuk laman ini, jadi tiada apa-apa boleh dimuatkan atau disimpan. Mod persendirian ialah punca yang biasa.')}</p>
          ) : records === undefined ? null : screen === 'Overview' ? (
            <OverviewScreen records={records} onGo={go} />
          ) : screen === 'Assets' ? (
            <AssetsScreen assets={records.assets} profile={records.profile} />
          ) : screen === 'Loans' ? (
            <LoansScreen loans={records.loans} />
          ) : screen === 'Profile' ? (
            <ProfileScreen records={records} draft={profileDraft} />
          ) : (
            <GrowthScreen records={records} onGo={go} />
          )}
        </Fragment>
      </main>
    </div>
  )
}
