import { useCallback, useEffect, useRef, useState } from 'react'
import { FileUp, ScanText } from 'lucide-react'
import DropZone from './components/DropZone'
import InfoPage from './components/InfoPage'
import { ErrorScreen, LoadingScreen } from './components/StatusScreens'
import ShortcutsDialog from './components/ShortcutsDialog'
import SuggestionBanner from './components/SuggestionBanner'
import Toolbar from './components/Toolbar'
import Viewer from './components/Viewer'
import { useFileDrop } from './hooks/useFileDrop'
import { useFullscreen } from './hooks/useFullscreen'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { usePdfDocument } from './hooks/usePdfDocument'
import { usePersistedState } from './hooks/usePersistedState'
import { clamp } from './utils/math'
import { getSuggestion } from './utils/suggestion'
import { THEMES, getTheme } from './utils/themes'
import type { JumpRequest, PageTone, ThemeId, Zoom } from './types'

const ZOOM_STEPS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4]

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname)
  useEffect(() => {
    const updatePathname = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', updatePathname)
    window.addEventListener('app:navigate', updatePathname)
    return () => {
      window.removeEventListener('popstate', updatePathname)
      window.removeEventListener('app:navigate', updatePathname)
    }
  }, [])

  const normalizedPathname = pathname.replace(/\/+$/, '') || '/'
  const page = normalizedPathname.slice(1)

  if (page === 'features' || page === 'privacy' || page === 'about') {
    return <InfoPage page={page} />
  }

  return <ReaderApp />
}

function ReaderApp() {
  const { state, open } = usePdfDocument()
  const [themeId, setThemeId] = usePersistedState<ThemeId>('innvert:theme', 'inverted')
  const [suggestions, setSuggestions] = usePersistedState('innvert:suggestions', true)
  const [smartInvert, setSmartInvert] = usePersistedState('innvert:smartInvert', true)
  const [zoom, setZoom] = useState<Zoom>('fit')
  const [scale, setScale] = useState(1)
  const [page, setPage] = useState(1)
  const [jump, setJump] = useState<JumpRequest | null>(null)
  const [tones, setTones] = useState<Record<number, PageTone>>({})
  const [dismissed, setDismissed] = useState<string[]>([])
  const [help, setHelp] = useState(false)
  const picker = useRef<HTMLInputElement>(null)
  const { isFullscreen, toggle: toggleFullscreen } = useFullscreen()

  const theme = getTheme(themeId)
  const ready = state.status === 'ready'
  const numPages = ready ? state.doc.numPages : 0

  const handleFile = useCallback(
    (file: File) => {
      setPage(1)
      setJump(null)
      setTones({})
      setDismissed([])
      setZoom('fit')
      void open(file)
    },
    [open],
  )
  const dragging = useFileDrop(handleFile)
  const browse = useCallback(() => picker.current?.click(), [])
  const onTone = useCallback((p: number, tone: PageTone) => setTones((t) => (t[p] === tone ? t : { ...t, [p]: tone })), [])

  const goTo = useCallback(
    (p: number) => {
      if (!numPages) return
      const n = clamp(Math.round(p), 1, numPages)
      setPage(n)
      setJump({ page: n, id: performance.now() })
    },
    [numPages],
  )
  const zoomIn = () => setZoom(ZOOM_STEPS.find((s) => s > scale + 0.01) ?? ZOOM_STEPS[ZOOM_STEPS.length - 1])
  const zoomOut = () => setZoom([...ZOOM_STEPS].reverse().find((s) => s < scale - 0.01) ?? ZOOM_STEPS[0])
  const cycleTheme = () => setThemeId(THEMES[(THEMES.findIndex((t) => t.id === themeId) + 1) % THEMES.length].id)

  const shortcuts: Record<string, () => void> = {
    o: browse,
    '?': () => setHelp((h) => !h),
    Escape: () => setHelp(false),
  }
  if (ready) {
    Object.assign(shortcuts, {
      ArrowRight: () => goTo(page + 1),
      n: () => goTo(page + 1),
      ArrowLeft: () => goTo(page - 1),
      p: () => goTo(page - 1),
      Home: () => goTo(1),
      End: () => goTo(numPages),
      '+': zoomIn,
      '=': zoomIn,
      '-': zoomOut,
      _: zoomOut,
      '0': () => setZoom('fit'),
      i: () => setThemeId(themeId === 'inverted' ? 'original' : 'inverted'),
      t: cycleTheme,
      f: toggleFullscreen,
      g: () => document.getElementById('page-input')?.focus(),
      '1': () => setThemeId('original'),
      '2': () => setThemeId('inverted'),
      '3': () => setThemeId('sepia'),
      '4': () => setThemeId('dim'),
    })
  }
  useKeyboardShortcuts(shortcuts)

  useEffect(() => {
    document.title = state.status === 'ready' ? `${state.fileName} | INNVERT` : 'INNVERT: Read beyond the light'
  }, [state])

  const suggestion = ready && suggestions ? getSuggestion(tones[page], themeId) : null
  const activeSuggestion = suggestion && !dismissed.includes(suggestion.key) ? suggestion : null

  return (
    <div className="flex h-dvh flex-col bg-neutral-950 text-neutral-200">
      {state.status === 'ready' && (
        <Toolbar
          fileName={state.fileName}
          page={page}
          numPages={numPages}
          scale={scale}
          theme={themeId}
          suggestions={suggestions}
          smartInvert={smartInvert}
          isFullscreen={isFullscreen}
          onPage={goTo}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onFit={() => setZoom('fit')}
          onTheme={setThemeId}
          onToggleSuggestions={() => setSuggestions((s) => !s)}
          onToggleSmartInvert={() => setSmartInvert((enabled) => !enabled)}
          onFullscreen={toggleFullscreen}
          onOpen={browse}
          onHelp={() => setHelp(true)}
        />
      )}

      <main className="relative min-h-0 flex-1">
        {state.status === 'idle' && <DropZone onBrowse={browse} />}
        {state.status === 'loading' && <LoadingScreen fileName={state.fileName} progress={state.progress} />}
        {state.status === 'error' && <ErrorScreen message={state.message} onOpen={browse} />}
        {state.status === 'ready' && (
          <>
            <Viewer
              key={state.id}
              doc={state.doc}
              theme={theme}
              smartInvert={smartInvert}
              zoom={zoom}
              jump={jump}
              onPageChange={setPage}
              onScale={setScale}
              onTone={onTone}
            />
            {activeSuggestion && (
              <SuggestionBanner
                suggestion={activeSuggestion}
                onApply={() => setThemeId(activeSuggestion.theme)}
                onDismiss={() => setDismissed((d) => [...d, activeSuggestion.key])}
              />
            )}
            {state.scanned && (
              <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-md border border-neutral-800 bg-neutral-900/90 px-3 py-1.5 text-xs text-neutral-400">
                <ScanText className="size-3.5" /> Scanned PDF: text can’t be selected
              </div>
            )}
          </>
        )}
      </main>

      {help && <ShortcutsDialog onClose={() => setHelp(false)} />}

      {dragging && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-6 backdrop-blur-sm">
          <div className="flex w-full max-w-md flex-col items-center rounded-xl border border-dashed border-neutral-500 px-6 py-16 text-neutral-200">
            <FileUp className="size-7" strokeWidth={1.5} />
            <p className="mt-4 text-sm">Drop to open this PDF</p>
          </div>
        </div>
      )}

      <input
        ref={picker}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
          e.target.value = ''
        }}
      />
    </div>
  )
}
