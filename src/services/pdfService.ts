import { GlobalWorkerOptions, PasswordResponses, getDocument } from 'pdfjs-dist'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

// Parsing happens in a Web Worker so the UI thread stays responsive.
GlobalWorkerOptions.workerSrc = workerUrl

export interface PdfLoader {
  promise: Promise<PDFDocumentProxy>
  destroy: () => void
}

export function isPdfFile(file: File): boolean {
  return file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
}

export function loadPdf(data: Uint8Array, onProgress?: (fraction: number) => void): PdfLoader {
  const task = getDocument({
    data,
    isEvalSupported: false,
    cMapUrl: `${import.meta.env.BASE_URL}pdfjs/cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${import.meta.env.BASE_URL}pdfjs/standard_fonts/`,
  })
  let passwordDeclined = false

  task.onProgress = ({ loaded, total }: { loaded: number; total: number }) => {
    if (total > 0) onProgress?.(Math.min(1, loaded / total))
  }
  task.onPassword = (update: (password: string | Error) => void, reason: number) => {
    const message =
      reason === PasswordResponses.INCORRECT_PASSWORD
        ? 'Incorrect password. Try again:'
        : 'This PDF is password protected. Enter the password:'
    const password = window.prompt(message)
    if (password === null) {
      passwordDeclined = true
      void task.destroy()
    } else {
      update(password)
    }
  }

  return {
    promise: task.promise.catch((e) => {
      throw passwordDeclined ? new Error('A password is required to open this PDF.') : e
    }),
    destroy: () => void task.destroy(),
  }
}

/** Samples a few pages: almost no extractable text means the PDF is image-based. */
export async function detectScanned(doc: PDFDocumentProxy): Promise<boolean> {
  const n = doc.numPages
  const pages = [...new Set([1, Math.ceil(n / 2), n])]
  let chars = 0
  for (const p of pages) {
    const page = await doc.getPage(p)
    const content = await page.getTextContent()
    for (const item of content.items) if ('str' in item) chars += item.str.trim().length
    page.cleanup()
  }
  return chars < 30
}

export function describeError(e: unknown): string {
  const name = (e as { name?: string } | null)?.name
  if (name === 'InvalidPDFException') return 'This file doesn’t look like a valid PDF. It may be corrupted.'
  if (name === 'PasswordException') return 'This PDF is password protected and couldn’t be unlocked.'
  if (e instanceof Error && e.message) return e.message
  return 'Something went wrong while opening this PDF.'
}
