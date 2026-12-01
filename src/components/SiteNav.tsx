import { ArrowUpRight, Contrast, Github } from 'lucide-react'
import { handleAppNavigation } from '../utils/navigation'

export type InfoPageSlug = 'features' | 'privacy' | 'about'

const links: { href: string; label: string; slug: InfoPageSlug }[] = [
  { href: '/features', label: 'Features', slug: 'features' },
  { href: '/privacy', label: 'Privacy', slug: 'privacy' },
  { href: '/about', label: 'About', slug: 'about' },
]

export default function SiteNav({ activePage }: { activePage?: InfoPageSlug }) {
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-neutral-950/85 backdrop-blur-xl">
      <nav aria-label="Main navigation" className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="/" onClick={handleAppNavigation} className="group flex items-center gap-2.5" aria-label="INNVERT home">
          <span className="grid size-8 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-neutral-200 transition-colors group-hover:bg-white/10">
            <Contrast className="size-4" />
          </span>
          <span className="text-sm font-semibold tracking-[0.22em] text-neutral-100">INNVERT</span>
        </a>
        <div className="flex items-center gap-1 sm:gap-2">
          <ul className="flex items-center gap-0.5 sm:gap-1">
            {links.map(({ href, label, slug }) => (
              <li key={slug}>
                <a
                  href={href}
                  onClick={handleAppNavigation}
                  aria-current={activePage === slug ? 'page' : undefined}
                  className={`rounded-full px-3 py-2 text-xs transition-colors max-[360px]:px-2 sm:px-4 sm:text-sm ${
                    activePage === slug
                      ? ' text-white'
                      : 'text-neutral-400 hover:text-neutral-100'
                  }`}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="https://github.com/anuragnibhamishra/innvert"
            target="_blank"
            rel="noreferrer"
            className="ml-3 hidden items-center gap-1.5 rounded-full bg-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-950 transition-colors hover:bg-white sm:inline-flex"
          >
            <Github className="size-4" /> GitHub
          </a>
        </div>
      </nav>
    </header>
  )
}
