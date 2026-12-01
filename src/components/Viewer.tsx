import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import PageView from './PageView'
import { Spinner } from './StatusScreens'
import { clamp } from '../utils/math'
import type { ThemeDef } from '../utils/themes'
import type { JumpRequest, PageTone, Size, Zoom } from '../types'

interface Props {
  doc: PDFDocumentProxy
  theme: ThemeDef
  smartInvert: boolean
  zoom: Zoom
  jump: JumpRequest | null
  onPageChange: (page: number) => void
  onScale: (scale: number) => void
  onTone: (page: number, tone: PageTone) => void
}

function Viewer({ doc, theme, smartInvert, zoom, jump, onPageChange, onScale, onTone }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const ratio = useRef(0)
  const currentPage = useRef(1)
  const raf = useRef(0)
  const [base, setBase] = useState<Size | null>(null)
  const [width, setWidth] = useState(0)

  // First page size is the estimate for every placeholder until real sizes are known.
  useEffect(() => {
    let off = false
    doc
      .getPage(1)
      .then((p) => {
        const v = p.getViewport({ scale: 1 })
        p.cleanup()
        if (!off) setBase({ w: v.width, h: v.height })
      })
      .catch(() => !off && setBase({ w: 612, h: 792 }))
    return () => {
      off = true
    }
  }, [doc])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    scrollRef.current?.focus({ preventScroll: true })
  }, [doc])

  const scale =
    zoom === 'fit' ? (base && width ? Math.round(clamp((width - 32) / base.w, 0.25, 4) * 1000) / 1000 : 1) : zoom

  useEffect(() => {
    onScale(scale)
  }, [scale, onScale])

  // Keep the reading position when the zoom level changes.
  useLayoutEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = ratio.current * el.scrollHeight
  }, [scale])

  const computePage = useCallback(() => {
    const el = scrollRef.current
    const list = listRef.current
    if (!el || !list || !list.children.length) return
    const count = list.children.length
    let page: number
    if (el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 2) {
      page = count
    } else {
      const probe = el.scrollTop + el.clientHeight * 0.35
      let lo = 0
      let hi = count - 1
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1
        if ((list.children[mid] as HTMLElement).offsetTop <= probe) lo = mid
        else hi = mid - 1
      }
      page = lo + 1
    }
    if (page !== currentPage.current) {
      currentPage.current = page
      onPageChange(page)
    }
  }, [onPageChange])

  const handleScroll = () => {
    const el = scrollRef.current
    if (!el) return
    ratio.current = el.scrollTop / Math.max(1, el.scrollHeight)
    if (raf.current) return
    raf.current = requestAnimationFrame(() => {
      raf.current = 0
      computePage()
    })
  }

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  useEffect(() => {
    if (!jump) return
    const el = scrollRef.current
    const target = listRef.current?.children[jump.page - 1] as HTMLElement | undefined
    if (el && target) {
      currentPage.current = jump.page
      el.scrollTo({ top: target.offsetTop - 12 })
    }
  }, [jump])

  return (
    <div
      ref={scrollRef}
      tabIndex={0}
      onScroll={handleScroll}
      aria-label="Document"
      className="reader scroll-quiet relative h-full overflow-auto transition-colors duration-200"
      style={{ background: theme.backdrop }}
    >
      {!base ? (
        <div className="grid h-full place-items-center"><Spinner /></div>
      ) : (
        <div ref={listRef} className="mx-auto w-max min-w-full px-4 py-4">
          {Array.from({ length: doc.numPages }, (_, i) => (
            <PageView
              key={i + 1}
              doc={doc}
              pageNumber={i + 1}
              scale={scale}
              estimate={base}
              filter={theme.filter}
              smartInvert={smartInvert && theme.id === 'inverted'}
              rootRef={scrollRef}
              onTone={onTone}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default memo(Viewer)
