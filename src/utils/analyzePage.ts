import type { PageTone } from '../types'

/** Downsamples a rendered page and classifies its overall background. */
export function detectTone(canvas: HTMLCanvasElement): PageTone {
  const W = 32
  const H = 44
  const probe = document.createElement('canvas')
  probe.width = W
  probe.height = H
  const ctx = probe.getContext('2d', { willReadFrequently: true })
  if (!ctx) return 'mixed'
  ctx.drawImage(canvas, 0, 0, W, H)
  const px = ctx.getImageData(0, 0, W, H).data

  let light = 0
  let dark = 0
  const total = W * H
  for (let i = 0; i < px.length; i += 4) {
    const lum = px[i + 3] < 128 ? 1 : (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255
    if (lum > 0.6) light++
    else if (lum < 0.35) dark++
  }
  if (light / total >= 0.7) return 'light'
  if (dark / total >= 0.7) return 'dark'
  return 'mixed'
}
