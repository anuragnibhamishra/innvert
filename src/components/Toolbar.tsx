import { useState } from 'react'
import {
  ArrowLeftRight, ChevronLeft, ChevronRight, Contrast, FolderOpen, Image, Keyboard,
  Lightbulb, Maximize, Minimize, ZoomIn, ZoomOut,
} from 'lucide-react'
import IconButton from './IconButton'
import ThemePicker from './ThemePicker'
import type { ThemeId } from '../types'

interface Props {
  fileName: string
  page: number
  numPages: number
  scale: number
  theme: ThemeId
  suggestions: boolean
  smartInvert: boolean
  isFullscreen: boolean
  onPage: (page: number) => void
  onZoomIn: () => void
  onZoomOut: () => void
  onFit: () => void
  onTheme: (id: ThemeId) => void
  onToggleSuggestions: () => void
  onToggleSmartInvert: () => void
  onFullscreen: () => void
  onOpen: () => void
  onHelp: () => void
}

function PageInput({ page, numPages, onGo }: { page: number; numPages: number; onGo: (p: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  const commit = () => {
    const n = parseInt(draft ?? '', 10)
    if (!Number.isNaN(n)) onGo(n)
    setDraft(null)
  }
  return (
    <div className="flex items-center gap-1.5 text-sm tabular-nums text-neutral-500">
      <input
        id="page-input"
        aria-label="Page number"
        inputMode="numeric"
        value={draft ?? String(page)}
        onFocus={(e) => {
          setDraft(String(page))
          e.currentTarget.select()
        }}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, ''))}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
        }}
        className="w-12 rounded-md bg-neutral-900 px-2 py-1 text-center text-neutral-100 outline-none focus:ring-1 focus:ring-neutral-600"
      />
      <span>of {numPages}</span>
    </div>
  )
}

export default function Toolbar(p: Props) {
  return (
    <header className="border-b border-neutral-900 bg-neutral-950">
      <div className="flex h-11 items-center justify-between px-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <span className="flex items-center gap-1 text-xs font-semibold tracking-[0.2em] text-neutral-100 sm:gap-2 sm:tracking-[0.3em]">
            <Contrast className="size-4" /> INNVERT
          </span>
          <span className="hidden max-w-40 truncate text-xs text-neutral-500 md:block" title={p.fileName}>{p.fileName}</span>
        </div>
        <div className="flex items-center gap-0.5 sm:gap-1">
          <ThemePicker value={p.theme} onChange={p.onTheme} />
          <IconButton className="size-5 sm:size-8" title="Smart inversion" active={p.smartInvert} onClick={p.onToggleSmartInvert}><Image className="size-4" /></IconButton>
          <IconButton className="size-5 sm:size-8" title="Smart theme suggestions" active={p.suggestions} onClick={p.onToggleSuggestions}><Lightbulb className="size-4" /></IconButton>
          <IconButton className="size-5 sm:size-8" title={p.isFullscreen ? 'Exit fullscreen (F)' : 'Fullscreen (F)'} onClick={p.onFullscreen}>
            {p.isFullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
          </IconButton>
          <IconButton className="size-5 sm:size-8" title="Open another PDF (O)" onClick={p.onOpen}><FolderOpen className="size-4" /></IconButton>
          <IconButton className="size-5 sm:size-8" title="Keyboard shortcuts (?)" onClick={p.onHelp}><Keyboard className="size-4" /></IconButton>
        </div>
      </div>

      <div className="flex h-10 items-center justify-between border-t border-neutral-900 px-3">
        <div className="flex items-center gap-0.5 sm:gap-1">
          <IconButton className="size-6 sm:size-8" title="Previous page (←)" onClick={() => p.onPage(p.page - 1)} disabled={p.page <= 1}><ChevronLeft className="size-4" /></IconButton>
          <PageInput page={p.page} numPages={p.numPages} onGo={p.onPage} />
          <IconButton className="size-6 sm:size-8" title="Next page (→)" onClick={() => p.onPage(p.page + 1)} disabled={p.page >= p.numPages}><ChevronRight className="size-4" /></IconButton>
        </div>
        <div className="flex items-center gap-0.5 sm:gap-1">
          <IconButton className="size-6 sm:size-8" title="Zoom out (−)" onClick={p.onZoomOut}><ZoomOut className="size-4" /></IconButton>
          <span className="w-10 text-center text-xs tabular-nums text-neutral-400">{Math.round(p.scale * 100)}%</span>
          <IconButton className="size-6 sm:size-8" title="Zoom in (+)" onClick={p.onZoomIn}><ZoomIn className="size-4" /></IconButton>
          <IconButton className="size-6 sm:size-8" title="Fit to width (0)" onClick={p.onFit}><ArrowLeftRight className="size-4" /></IconButton>
        </div>
      </div>
    </header>
  )
}
