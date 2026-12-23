import { Smartphone } from 'lucide-react'
import { install, useInstallWay } from '../../install'
import { card, primaryButton } from '../../ui'

/** Hidden once installed, and in browsers that can't install the app. */
export function Install() {
  const way = useInstallWay()
  if (!way) return null
  return (
    <section aria-labelledby="install" className={`${card} min-w-0`}>
      <h2 id="install" className="text-lg font-bold tracking-tight">Install the app</h2>
      <p className="mt-1 text-muted">Open Kira Harta from its own icon, without the browser around it.</p>
      {way === 'button' && (
        <button type="button" className={`${primaryButton} mt-4`} onClick={install}>
          <Smartphone aria-hidden size={18} /> Install
        </button>
      )}
      {way === 'android' && (
        <p className="mt-3">Open your browser’s menu, then choose <b>Install app</b> or <b>Add to Home screen</b>.</p>
      )}
      {way === 'iphone' ? (
        <ol className="mt-3 list-decimal space-y-1.5 pl-5">
          <li>If you’ve added anything here, tap <b>Back up</b> above.</li>
          <li>Tap your browser’s <b>Share</b> button, then <b>Add to Home Screen</b>.</li>
          <li>Open the new app. It starts empty, so go to Profile and tap <b>Restore</b>.</li>
        </ol>
      ) : (
        <p className="mt-4 text-sm text-muted">Your data stays where it is. Clearing this browser’s data also clears the app’s.</p>
      )}
    </section>
  )
}
