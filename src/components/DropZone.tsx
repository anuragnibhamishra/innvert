import {
  FileUp,
} from 'lucide-react'
import SiteNav from './SiteNav'

export default function DropZone({ onBrowse }: { onBrowse: () => void }) {
  return (
    <div className="flex h-full flex-col bg-neutral-950 text-neutral-200">
      <SiteNav />
      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-14 sm:px-8">
        <div className="relative w-full max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3.5 py-1.5 text-[10px] font-medium tracking-[0.18em] text-neutral-400 sm:text-xs">
            YOUR PERSONAL READING SPACE
          </p>
          <h1 className="mt-6 text-4xl font-medium tracking-tight text-neutral-50 sm:text-6xl">Read beyond<br className="sm:hidden" /> the light.</h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-neutral-400 sm:text-base">
            A more comfortable way to read PDFs. Your files stay on your device.
          </p>
          <button
            type="button"
            onClick={onBrowse}
            className="group mt-10 w-full rounded-3xl border border-dashed border-white/15 bg-white/[0.025] px-6 py-12 transition-colors hover:border-neutral-500 hover:bg-neutral-900/40 sm:py-16"
          >
            <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.045] text-neutral-300 transition-colors group-hover:border-neutral-500 group-hover:bg-white/10 group-hover:text-white">
              <FileUp className="size-6" strokeWidth={1.5} />
            </span>
            <span className="mt-5 block text-sm font-medium text-neutral-200">Drop a PDF here, or click to choose one</span>
            <span className="mt-2 block text-xs text-neutral-500">Your document stays on your device</span>
          </button>
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-neutral-600">
            <span className="size-1 rounded-full bg-neutral-400" />
            No account. No upload. Just reading.
          </div>
        </div>
      </div>
    </div>
  )
}
