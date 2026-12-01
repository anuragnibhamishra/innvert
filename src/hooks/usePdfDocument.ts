import { useCallback, useEffect, useRef, useState } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { describeError, detectScanned, isPdfFile, loadPdf } from '../services/pdfService'

export type PdfState =
  | { status: 'idle' }
  | { status: 'loading'; fileName: string; progress: number }
  | { status: 'ready'; id: number; doc: PDFDocumentProxy; fileName: string; scanned: boolean }
  | { status: 'error'; message: string; fileName?: string }

export function usePdfDocument() {
  const [state, setState] = useState<PdfState>({ status: 'idle' })
  const loadId = useRef(0)
  const current = useRef<PDFDocumentProxy | null>(null)

  const release = useCallback(() => {
    void current.current?.destroy()
    current.current = null
  }, [])

  const open = useCallback(
    async (file: File) => {
      const id = ++loadId.current
      if (!isPdfFile(file)) {
        release()
        setState({ status: 'error', message: `“${file.name}” isn’t a PDF. Choose a .pdf file.` })
        return
      }
      setState({ status: 'loading', fileName: file.name, progress: 0 })
      release()
      try {
        const data = new Uint8Array(await file.arrayBuffer())
        const loader = loadPdf(data, (progress) => {
          if (id === loadId.current) setState({ status: 'loading', fileName: file.name, progress })
        })
        const doc = await loader.promise
        if (id !== loadId.current) {
          void doc.destroy()
          return
        }
        current.current = doc
        const scanned = await detectScanned(doc).catch(() => false)
        if (id !== loadId.current) return
        setState({ status: 'ready', id, doc, fileName: file.name, scanned })
      } catch (e) {
        if (id === loadId.current) setState({ status: 'error', message: describeError(e), fileName: file.name })
      }
    },
    [release],
  )

  const reset = useCallback(() => {
    loadId.current++
    release()
    setState({ status: 'idle' })
  }, [release])

  useEffect(() => release, [release])

  return { state, open, reset }
}
