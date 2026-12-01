import { useEffect, useRef } from 'react'

export type ShortcutMap = Record<string, () => void>

export function useKeyboardShortcuts(map: ShortcutMap) {
  const ref = useRef(map)

  useEffect(() => {
    ref.current = map
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const target = e.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
      const fn = ref.current[e.key]
      if (fn) {
        e.preventDefault()
        fn()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
