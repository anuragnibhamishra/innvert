import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pdfjsRoot = join(root, 'node_modules', 'pdfjs-dist')
const outputRoot = join(root, 'public', 'pdfjs')

for (const asset of ['cmaps', 'standard_fonts']) {
  const source = join(pdfjsRoot, asset)
  if (!existsSync(source)) {
    throw new Error(`Required PDF.js asset directory not found: ${source}`)
  }
}

rmSync(outputRoot, { recursive: true, force: true })
mkdirSync(outputRoot, { recursive: true })

for (const asset of ['cmaps', 'standard_fonts', 'wasm']) {
  const source = join(pdfjsRoot, asset)
  if (existsSync(source)) {
    cpSync(source, join(outputRoot, asset), { recursive: true })
  }
}

console.log(`Copied PDF.js assets to ${outputRoot}`)
