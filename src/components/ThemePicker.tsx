import { BookOpen, Moon, Sun, SunDim } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ThemeId } from '../types'
import { THEMES } from '../utils/themes'

const ICONS: Record<ThemeId, ReactNode> = {
  original: <Sun className="size-4" />,
  inverted: <Moon className="size-4" />,
  sepia: <BookOpen className="size-4" />,
  dim: <SunDim className="size-4" />,
}

export default function ThemePicker({ value, onChange }: { value: ThemeId; onChange: (id: ThemeId) => void }) {
  return (
    <div role="radiogroup" aria-label="Reading theme" className="flex items-center rounded-lg bg-neutral-900/70 p-0.5">
      {THEMES.map((t, i) => (
        <button
          key={t.id}
          type="button"
          role="radio"
          aria-checked={value === t.id}
          title={`${t.label} (${i + 1})`}
          onClick={() => onChange(t.id)}
          className={`flex h-5 items-center gap-0 rounded-md px-0 text-xs transition-colors sm:h-7 sm:gap-1.5 sm:px-2 ${
            value === t.id ? 'bg-neutral-800 text-neutral-50' : 'text-neutral-500 hover:text-neutral-200'
          }`}
        >
          {ICONS[t.id]}
          <span className="hidden lg:inline">{t.label}</span>
        </button>
      ))}
    </div>
  )
}
