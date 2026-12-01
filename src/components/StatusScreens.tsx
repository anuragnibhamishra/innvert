import { AlertTriangle, Loader2 } from 'lucide-react'

export function Spinner() {
  return <Loader2 className="size-5 animate-spin text-neutral-500" aria-label="Loading" />
}

export function LoadingScreen({ fileName, progress }: { fileName: string; progress: number }) {
  return (
    <div className="grid h-full place-items-center px-6" role="status">
      <div className="w-full max-w-xs text-center">
        <div className="flex justify-center"><Spinner /></div>
        <p className="mt-4 truncate text-sm text-neutral-300" title={fileName}>Opening {fileName}</p>
        <div className="mt-4 h-px w-full bg-neutral-900">
          <div className="h-px bg-neutral-300 transition-[width] duration-200" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      </div>
    </div>
  )
}

export function ErrorScreen({ message, onOpen }: { message: string; onOpen: () => void }) {
  return (
    <div className="grid h-full place-items-center px-6" role="alert">
      <div className="max-w-sm text-center">
        <AlertTriangle className="mx-auto size-6 text-neutral-500" strokeWidth={1.5} />
        <p className="mt-4 text-sm leading-relaxed text-neutral-300">{message}</p>
        <button
          type="button"
          onClick={onOpen}
          className="mt-6 rounded-md border border-neutral-800 px-4 py-2 text-sm text-neutral-200 transition-colors hover:border-neutral-600 hover:bg-neutral-900"
        >
          Choose another PDF
        </button>
      </div>
    </div>
  )
}
