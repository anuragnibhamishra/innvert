import { OPS } from 'pdfjs-dist'
import type { PDFPageProxy, PageViewport } from 'pdfjs-dist'

export interface ImageRegion {
  x: number
  y: number
  width: number
  height: number
}

type Matrix = [number, number, number, number, number, number]

const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0]
const IMAGE_OPERATORS = new Set<number>(
  [
    OPS.paintImageXObject,
    OPS.paintInlineImageXObject,
    OPS.paintImageMaskXObject,
    Reflect.get(OPS, 'paintJpegXObject'),
  ].filter((operator): operator is number => typeof operator === 'number'),
)

function toMatrix(value: unknown): Matrix | null {
  if (!Array.isArray(value) || value.length < 6) return null
  const values = value.slice(0, 6)
  if (!values.every((part) => typeof part === 'number' && Number.isFinite(part))) return null
  return values as Matrix
}

function multiply(a: Matrix, b: Matrix): Matrix {
  return [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5],
  ]
}

function getBounds(matrix: Matrix): ImageRegion {
  const points = [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ].map(([x, y]) => [matrix[0] * x + matrix[2] * y + matrix[4], matrix[1] * x + matrix[3] * y + matrix[5]])
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  const left = Math.min(...xs)
  const top = Math.min(...ys)
  return { x: left, y: top, width: Math.max(...xs) - left, height: Math.max(...ys) - top }
}

function overlaps(a: ImageRegion, b: ImageRegion) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
}

function mergeRegions(regions: ImageRegion[]): ImageRegion[] {
  const merged: ImageRegion[] = []
  for (const region of regions) {
    let current = region
    for (let i = 0; i < merged.length;) {
      const other = merged[i]
      if (overlaps(current, other)) {
        const x = Math.min(current.x, other.x)
        const y = Math.min(current.y, other.y)
        current = {
          x,
          y,
          width: Math.max(current.x + current.width, other.x + other.width) - x,
          height: Math.max(current.y + current.height, other.y + other.height) - y,
        }
        merged.splice(i, 1)
        i = 0
      } else {
        i += 1
      }
    }
    merged.push(current)
  }
  return merged
}

export async function getImageRegions(page: PDFPageProxy, viewport: PageViewport): Promise<ImageRegion[]> {
  const operatorList = await page.getOperatorList()
  const viewportMatrix = toMatrix(viewport.transform)
  if (!viewportMatrix) return []

  const stack: Matrix[] = []
  let current = IDENTITY
  const regions: ImageRegion[] = []

  for (let i = 0; i < operatorList.fnArray.length; i += 1) {
    const operator = operatorList.fnArray[i]
    const args = operatorList.argsArray[i]
    if (operator === OPS.save || operator === OPS.paintFormXObjectBegin) {
      stack.push([...current])
      if (operator === OPS.paintFormXObjectBegin && Array.isArray(args)) {
        const transform = toMatrix(args[0])
        if (transform) current = multiply(current, transform)
      }
    } else if (operator === OPS.restore || operator === OPS.paintFormXObjectEnd) {
      current = stack.pop() ?? IDENTITY
    } else if (operator === OPS.transform) {
      const transform = toMatrix(args)
      if (transform) current = multiply(current, transform)
    } else if (IMAGE_OPERATORS.has(operator)) {
      const bounds = getBounds(multiply(viewportMatrix, current))
      const left = Math.max(0, bounds.x)
      const top = Math.max(0, bounds.y)
      const right = Math.min(viewport.width, bounds.x + bounds.width)
      const bottom = Math.min(viewport.height, bounds.y + bounds.height)
      const region = { x: left, y: top, width: right - left, height: bottom - top }
      if (region.width < 24 || region.height < 24) continue
      if (region.width * region.height > viewport.width * viewport.height * 0.8) return []
      regions.push(region)
    }
  }

  return mergeRegions(regions)
}
