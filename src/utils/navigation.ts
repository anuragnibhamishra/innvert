import type { MouseEvent } from 'react'

export function handleAppNavigation(event: MouseEvent<HTMLAnchorElement>) {
  const anchor = event.currentTarget
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    anchor.target ||
    anchor.hasAttribute('download')
  ) {
    return
  }

  const destination = new URL(anchor.href)
  if (destination.origin !== window.location.origin) return

  event.preventDefault()
  window.history.pushState(null, '', destination)
  window.dispatchEvent(new Event('app:navigate'))
}
