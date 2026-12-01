import { X } from 'lucide-react'
import type { Suggestion } from '../utils/suggestion'
import { getTheme } from '../utils/themes'

interface Props {
  suggestion: Suggestion
  onApply: () => void
  onDismiss: () => void
}

export default function SuggestionBanner({ suggestion, onApply, onDismiss }: Props) {
  return (
    <div role="status" className="absolute left-1/2 top-3 z-10 flex w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-900/95 py-2 pl-4 pr-2 text-sm text-neutral-300 backdrop-blur">
      <p className="flex-1 leading-snug">{suggestion.message}</p>
      <button type="button" onClick={onApply} className="shrink-0 rounded-md bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-950 hover:bg-white">
        Use {getTheme(suggestion.theme).label}
      </button>
      <button type="button" onClick={onDismiss} aria-label="Dismiss suggestion" className="grid size-7 shrink-0 place-items-center rounded-md text-neutral-500 hover:bg-neutral-800 hover:text-neutral-200">
        <X className="size-4" />
      </button>
    </div>
  )
}
