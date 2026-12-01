import { useEffect } from 'react'
import {
  ArrowDown, ArrowRight, Check, Eye, FileText, Keyboard, Laptop, LockKeyhole,
  ScanLine, Sparkles, SunMoon, Zap,
} from 'lucide-react'
import SiteNav, { type InfoPageSlug } from './SiteNav'
import { handleAppNavigation } from '../utils/navigation'

const featureCards = [
  {
    icon: SunMoon,
    title: 'Read your way',
    description: 'Switch between original, inverted, sepia, and dim themes to find a comfortable view.',
  },
  {
    icon: ScanLine,
    title: 'Thoughtful inversion',
    description: 'Smart inversion protects images and page details while changing the tones around them.',
  },
  {
    icon: Sparkles,
    title: 'Helpful suggestions',
    description: 'Optional page-aware tips help you choose a better reading theme as you go.',
  },
  {
    icon: Keyboard,
    title: 'Stay in flow',
    description: 'Navigate pages, adjust zoom, change themes, and toggle fullscreen with keyboard shortcuts.',
  },
  {
    icon: FileText,
    title: 'A focused reader',
    description: 'Drop in a PDF, move through pages, and keep your document library close at hand.',
  },
  {
    icon: Zap,
    title: 'Quick controls',
    description: 'Fine-tune zoom, jump to a page, and make the reading surface fit your screen.',
  },
]

const pageCopy: Record<InfoPageSlug, { eyebrow: string; title: string; intro: string }> = {
  features: {
    eyebrow: 'MADE FOR THE LONG READ',
    title: 'A calmer way to get through the page.',
    intro: 'INNVERT gives you a little more control over how PDFs look and feel, without getting between you and what you’re reading.',
  },
  privacy: {
    eyebrow: 'PRIVATE BY DESIGN',
    title: 'Your documents stay yours.',
    intro: 'Reading should not mean handing over your files. INNVERT processes PDFs right in your browser, on your device.',
  },
  about: {
    eyebrow: 'A SMALL TOOL FOR BIG READS',
    title: 'Read beyond the light.',
    intro: 'INNVERT is a focused PDF reader for people who spend a lot of time with documents and want a more comfortable way to read them.',
  },
}

function PageIntro({ page }: { page: InfoPageSlug }) {
  const { eyebrow, title, intro } = pageCopy[page]
  return (
    <section className="relative overflow-hidden px-5 pb-16 pt-16 sm:px-8 sm:pb-20 sm:pt-24">
      <div className="relative mx-auto max-w-4xl text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.2em] text-neutral-300 sm:text-xs">
          <span className="size-1.5 rounded-full bg-neutral-400" />
          {eyebrow}
        </p>
        <h1 className="mx-auto mt-7 max-w-3xl text-4xl font-medium leading-[1.08] tracking-tight text-neutral-50 sm:text-6xl">
          {title}
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-neutral-400 sm:text-lg sm:leading-8">
          {intro}
        </p>
      </div>
    </section>
  )
}

function FeaturesContent() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 sm:pb-28">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {featureCards.map(({ icon: Icon, title, description }, index) => (
            <article key={title} className="group rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 transition-colors hover:border-white/20 hover:bg-white/[0.045] sm:p-7">
              <div className="flex items-start justify-between">
                <span className="grid size-11 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-neutral-200">
                  <Icon className="size-5" strokeWidth={1.7} />
                </span>
                <span className="font-mono text-xs text-neutral-600">0{index + 1}</span>
              </div>
              <h2 className="mt-7 text-lg font-medium text-neutral-100">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-neutral-400">{description}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}

function PrivacyContent() {
  const promises = [
    'PDFs are opened and processed locally in your browser.',
    'Your documents are not uploaded to an INNVERT server.',
    'Reading preferences are stored in your browser on this device.',
  ]
  return (
    <>
      <section className="mx-auto grid max-w-6xl gap-10 px-5 pb-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:pb-28">
        <div className="h-fit rounded-3xl border border-white/10 bg-neutral-900/60 p-7 sm:p-9">
          <div className="grid size-12 place-items-center rounded-2xl bg-neutral-200 text-neutral-950">
            <LockKeyhole className="size-5" />
          </div>
          <h2 className="mt-6 text-xl font-medium text-neutral-100">On your device. By default.</h2>
          <p className="mt-3 text-sm leading-6 text-neutral-400">
            Your PDF stays in the browser session while you read. INNVERT does not need an account or a document upload to work.
          </p>
        </div>
        <div className="divide-y divide-white/[0.08]">
          {promises.map((promise, index) => (
            <div key={promise} className="flex gap-4 py-5 first:pt-0 last:pb-0">
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-white/15 text-neutral-200">
                <Check className="size-3.5" />
              </span>
              <div>
                <span className="font-mono text-[10px] tracking-widest text-neutral-600">0{index + 1}</span>
                <p className="mt-1 text-sm leading-6 text-neutral-200">{promise}</p>
              </div>
            </div>
          ))}
          <div className="flex gap-4 py-5">
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-white/10 text-neutral-400">
              <Eye className="size-3.5" />
            </span>
            <div>
              <span className="font-mono text-[10px] tracking-widest text-neutral-600">A NOTE</span>
              <p className="mt-1 text-sm leading-6 text-neutral-400">
                Your browser may keep preferences such as theme and reading options in local storage. Clearing site data removes them.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function AboutContent() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8 sm:pb-28">
        <div className="grid gap-5 md:grid-cols-2">
          <article className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-7 sm:p-9">
            <div className="font-mono text-xs tracking-widest text-neutral-300">THE IDEA</div>
            <h2 className="mt-5 text-2xl font-medium tracking-tight text-neutral-100">The page should fit the reader.</h2>
            <p className="mt-4 text-sm leading-7 text-neutral-400">
              Bright pages aren’t comfortable for everyone, or at every hour. INNVERT makes it easy to change the reading experience to suit your screen and your preferences.
            </p>
          </article>
          <article className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-7 sm:p-9">
            <div className="font-mono text-xs tracking-widest text-neutral-300">THE APPROACH</div>
            <h2 className="mt-5 text-2xl font-medium tracking-tight text-neutral-100">Simple, useful, and yours.</h2>
            <p className="mt-4 text-sm leading-7 text-neutral-400">
              A focused set of reading tools, thoughtful defaults, and local document handling. Open your PDF, choose what works, and get on with your reading.
            </p>
          </article>
        </div>
      </section>
    </>
  )
}

function Callout({ icon: Icon, title, body }: { icon: typeof LockKeyhole; title: string; body: string }) {
  return (
    <section className="mx-5 mb-10 overflow-hidden rounded-3xl border border-white/10 bg-neutral-900/60 px-6 py-9 sm:mx-8 sm:mb-14 sm:px-10 sm:py-11">
      <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-7 sm:flex-row sm:items-center">
        <div className="max-w-xl">
          <span className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-neutral-200">
            <Icon className="size-4" />
          </span>
          <h2 className="mt-4 text-xl font-medium tracking-tight text-neutral-100 sm:text-2xl">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-400">{body}</p>
        </div>
        <a href="/" onClick={handleAppNavigation} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-neutral-200 px-5 py-3 text-sm font-semibold text-neutral-950 transition-colors hover:bg-white">
          Open INNVERT <ArrowRight className="size-4" />
        </a>
      </div>
    </section>
  )
}

export default function InfoPage({ page }: { page: InfoPageSlug }) {
  const title = page === 'features' ? 'Features' : page === 'privacy' ? 'Privacy' : 'About'

  useEffect(() => {
    document.title = `${title} | INNVERT`
  }, [title])

  return (
    <div className="min-h-dvh bg-neutral-950 text-neutral-200">
      <SiteNav activePage={page} />
      <main>
        <PageIntro page={page} />
        {page === 'features' && <FeaturesContent />}
        {page === 'privacy' && <PrivacyContent />}
        {page === 'about' && <AboutContent />}
      </main>
      <footer className="border-t border-white/[0.07] px-5 py-6 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-xs text-neutral-600 sm:flex-row sm:items-center sm:justify-between">
          <span className="tracking-[0.18em]">INNVERT · READ BEYOND THE LIGHT</span>
          <nav aria-label="Footer navigation" className="flex gap-4">
            <a href="/features" onClick={handleAppNavigation} className="transition-colors hover:text-neutral-300">Features</a>
            <a href="/privacy" onClick={handleAppNavigation} className="transition-colors hover:text-neutral-300">Privacy</a>
            <a href="/about" onClick={handleAppNavigation} className="transition-colors hover:text-neutral-300">About</a>
            <a href="https://github.com/innvert/innvert" target="_blank" rel="noreferrer" className="transition-colors hover:text-neutral-300">GitHub</a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
