import type { ReactNode } from 'react'

interface Props {
  className?: string
  title: string
  onClick: () => void
  disabled?: boolean
  active?: boolean
  children: ReactNode
}

export default function IconButton({ className, title, onClick, disabled, active, children }: Props) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`grid ${className ?? 'size-8'} place-items-center rounded-md transition-colors disabled:pointer-events-none disabled:opacity-30 ${
        active ? 'bg-neutral-800 text-neutral-100' : 'text-neutral-400 hover:bg-neutral-900 hover:text-neutral-100'
      }`}
    >
      {children}
    </button>
  )
}
