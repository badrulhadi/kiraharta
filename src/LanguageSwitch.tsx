import { Languages } from 'lucide-react'
import type { Language } from './language'

/** Named in the language it switches to, for people who can't read the current one. */
export function LanguageSwitch({ language, onChange }: { language: Language; onChange: (next: Language) => void }) {
  const malay = language === 'ms'
  return (
    <button
      type="button"
      lang={malay ? 'en' : 'ms'}
      aria-label={malay ? 'EN, switch to English' : 'BM, tukar ke Bahasa Melayu'}
      onClick={() => onChange(malay ? 'en' : 'ms')}
      className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
    >
      <Languages aria-hidden size={18} /> {malay ? 'EN' : 'BM'}
    </button>
  )
}
