import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'

const root = document.documentElement

/** Follows the device until the user picks a side, then remembers that choice. */
export function ThemeSwitch() {
  const [dark, setDark] = useState(root.dataset.theme === 'dark')

  const apply = (next: boolean) => {
    root.dataset.theme = next ? 'dark' : 'light'
    setDark(next)
  }

  useEffect(() => {
    const device = matchMedia('(prefers-color-scheme: dark)')
    const follow = () => {
      if (!readChoice()) apply(device.matches)
    }
    device.addEventListener('change', follow)
    return () => device.removeEventListener('change', follow)
  }, [])

  useEffect(() => {
    // Colours the phone's status bar to match the page.
    const page = getComputedStyle(root).getPropertyValue('--page').trim()
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', page)
  }, [dark])

  const toggle = () => {
    apply(!dark)
    try {
      localStorage.setItem('theme', dark ? 'light' : 'dark')
    } catch {
      // Storage can be blocked. The switch still works until the page closes.
    }
  }

  const Icon = dark ? Moon : Sun
  return (
    <button type="button" role="switch" aria-checked={dark} onClick={toggle} className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-medium text-muted hover:text-ink">
      Dark mode
      <span aria-hidden className={`flex h-7 w-12 items-center rounded-full p-0.5 transition-colors motion-reduce:transition-none ${dark ? 'bg-own' : 'bg-axis'}`}>
        <span className={`grid size-6 place-items-center rounded-full bg-card text-ink transition-transform motion-reduce:transition-none ${dark ? 'translate-x-5' : ''}`}>
          <Icon size={14} />
        </span>
      </span>
    </button>
  )
}

function readChoice() {
  try {
    return localStorage.getItem('theme')
  } catch {
    return null
  }
}
