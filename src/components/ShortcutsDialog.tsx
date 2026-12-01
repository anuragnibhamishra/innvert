import { useEffect, useRef } from 'react'

const ROWS: [string, string][] = [
  ['← / →, P / N', 'Previous / next page'],
  ['Home / End', 'First / last page'],
  ['+ / −', 'Zoom in / out'],
  ['0', 'Fit to width'],
  ['I', 'Switch Original and Inverted'],
  ['T', 'Cycle themes'],
  ['1 to 4', 'Original, Inverted, Sepia, Dim'],
  ['G', 'Go to page'],
  ['F', 'Fullscreen'],
  ['O', 'Open another PDF'],
  ['?', 'Show or hide this panel'],
]

export default function ShortcutsDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => ref.current?.focus(), [])
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/60 px-4" onClick={onClose}>
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
        className="w-full max-w-sm rounded-xl border border-neutral-800 bg-neutral-950 p-5 outline-none"
      >
        <h2 className="text-sm font-medium text-neutral-100">Keyboard shortcuts</h2>
        <dl className="mt-4 space-y-2.5 text-sm">
          {ROWS.map(([keys, label]) => (
            <div key={keys} className="flex items-baseline justify-between gap-4">
              <dt className="text-neutral-400">{label}</dt>
              <dd className="shrink-0 rounded bg-neutral-900 px-2 py-0.5 text-xs text-neutral-200">{keys}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
