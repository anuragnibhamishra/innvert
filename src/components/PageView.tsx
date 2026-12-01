import { memo, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { TextLayer } from 'pdfjs-dist'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import { detectTone } from '../utils/analyzePage'
import { getImageRegions } from '../utils/imageRegions'
import type { ImageRegion } from '../utils/imageRegions'
import type { PageTone, Size } from '../types'

interface Props {
  doc: PDFDocumentProxy
  pageNumber: number
  scale: number
  estimate: Size
  filter: string
  smartInvert: boolean
  rootRef: RefObject<HTMLDivElement | null>
  onTone: (page: number, tone: PageTone) => void
}

function freeCanvases(host: HTMLElement) {
  // Zeroing the size releases the bitmap memory immediately (important on Safari).
  host.querySelectorAll('canvas').forEach((c) => {
    c.width = 0
    c.height = 0
  })
}

function clearPatchLayer(host: HTMLElement) {
  freeCanvases(host)
  host.replaceChildren()
}

function createImagePatches(source: HTMLCanvasElement, regions: ImageRegion[], dpr: number): HTMLCanvasElement[] {
  const patches: HTMLCanvasElement[] = []
  for (const region of regions) {
    const sx = Math.max(0, Math.round(region.x * dpr))
    const sy = Math.max(0, Math.round(region.y * dpr))
    const sw = Math.min(source.width - sx, Math.round(region.width * dpr))
    const sh = Math.min(source.height - sy, Math.round(region.height * dpr))
    if (sw <= 0 || sh <= 0) continue

    const patch = document.createElement('canvas')
    patch.width = sw
    patch.height = sh
    patch.style.position = 'absolute'
    patch.style.left = `${region.x}px`
    patch.style.top = `${region.y}px`
    patch.style.width = `${region.width}px`
    patch.style.height = `${region.height}px`
    const context = patch.getContext('2d')
    if (!context) {
      patch.width = 0
      patch.height = 0
      continue
    }
    context.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh)
    patches.push(patch)
  }
  return patches
}

function PageView({ doc, pageNumber, scale, estimate, filter, smartInvert, rootRef, onTone }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasHost = useRef<HTMLDivElement>(null)
  const patchHost = useRef<HTMLDivElement>(null)
  const textHost = useRef<HTMLDivElement>(null)
  const toneCb = useRef(onTone)
  const [visible, setVisible] = useState(false)
  const [size, setSize] = useState<Size>(estimate)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    toneCb.current = onTone
  })

  // Lazy rendering: only pages near the viewport get a canvas.
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      root: rootRef.current,
      rootMargin: '150% 0px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [rootRef])

  useEffect(() => {
    const canvasEl = canvasHost.current
    const patchEl = patchHost.current
    const textEl = textHost.current
    if (!canvasEl || !patchEl || !textEl) return

    if (!visible) {
      if (canvasEl.firstChild) {
        freeCanvases(canvasEl)
        canvasEl.replaceChildren()
        doc.getPage(pageNumber).then((p) => p.cleanup()).catch(() => {})
      }
      clearPatchLayer(patchEl)
      textEl.replaceChildren()
      return
    }

    clearPatchLayer(patchEl)
    let cancelled = false
    let task: RenderTask | undefined
    let layer: TextLayer | undefined
    let pendingCanvas: HTMLCanvasElement | undefined

    ;(async () => {
      const page = await doc.getPage(pageNumber)
      const unit = page.getViewport({ scale: 1 })
      if (!cancelled) setSize((s) => (s.w === unit.width && s.h === unit.height ? s : { w: unit.width, h: unit.height }))

      const viewport = page.getViewport({ scale })
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const canvas = document.createElement('canvas')
      pendingCanvas = canvas
      canvas.width = Math.floor(viewport.width * dpr)
      canvas.height = Math.floor(viewport.height * dpr)
      canvas.style.width = `${viewport.width}px`
      canvas.style.height = `${viewport.height}px`
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Canvas is not available in this browser.')

      // Render offscreen, then swap in, so zooming never flashes a blank page.
      task = page.render({ canvasContext: ctx, viewport, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined })
      await task.promise
      if (cancelled) {
        canvas.width = canvas.height = 0
        pendingCanvas = undefined
        return
      }
      freeCanvases(canvasEl)
      canvasEl.replaceChildren(canvas)
      pendingCanvas = undefined
      toneCb.current(pageNumber, detectTone(canvas))

      const regionsPromise = smartInvert
        ? getImageRegions(page, viewport).catch(() => {
            // Operator-list failures should leave normal inversion unchanged.
            return []
          })
        : null

      // Transparent text layer keeps native selection and search working on digital PDFs.
      const textDiv = document.createElement('div')
      textDiv.className = 'textLayer'
      textDiv.style.setProperty('--scale-factor', String(scale))
      textDiv.style.setProperty('--total-scale-factor', String(scale))
      textDiv.style.setProperty('--user-unit', '1')
      textEl.replaceChildren(textDiv)
      layer = new TextLayer({
        textContentSource: page.streamTextContent({ includeMarkedContent: true }),
        container: textDiv,
        viewport,
      })
      const textRender = layer.render()
      if (regionsPromise) {
        const [regions] = await Promise.all([regionsPromise, textRender])
        if (cancelled) return
        patchEl.replaceChildren(...createImagePatches(canvas, regions, dpr))
      } else {
        await textRender
      }
      if (!cancelled) setFailed(false)
    })().catch((e: unknown) => {
      if (pendingCanvas) {
        pendingCanvas.width = 0
        pendingCanvas.height = 0
        pendingCanvas = undefined
      }
      if (cancelled) {
        return
      }
      if ((e as { name?: string })?.name === 'RenderingCancelledException') return
      setFailed(true)
    })

    return () => {
      cancelled = true
      task?.cancel()
      layer?.cancel()
      if (pendingCanvas) {
        pendingCanvas.width = 0
        pendingCanvas.height = 0
        pendingCanvas = undefined
      }
      clearPatchLayer(patchEl)
    }
  }, [doc, pageNumber, scale, smartInvert, visible])

  // Free canvases when the page unmounts (e.g. a new document is opened).
  useEffect(() => {
    const host = canvasHost.current
    const patches = patchHost.current
    return () => {
      if (host) freeCanvases(host)
      if (patches) clearPatchLayer(patches)
    }
  }, [])

  return (
    <div
      ref={wrapRef}
      data-page={pageNumber}
      className="relative mx-auto mb-4 overflow-hidden"
      style={{ width: size.w * scale, height: size.h * scale }}
    >
      <div ref={canvasHost} className="absolute inset-0 bg-white transition-[filter] duration-200" style={{ filter }} />
      <div
        ref={patchHost}
        className="pointer-events-none absolute inset-0"
        style={{ display: smartInvert ? undefined : 'none' }}
      />
      <div ref={textHost} className="absolute inset-0" />
      {failed && (
        <div className="absolute inset-0 grid place-items-center text-sm text-neutral-500">
          Page {pageNumber} couldn’t be rendered.
        </div>
      )}
    </div>
  )
}

export default memo(PageView)
