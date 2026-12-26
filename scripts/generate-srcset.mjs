import { mkdir, readdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve('public/images')
const WIDTHS = [480, 800, 1200, 1600]
const manifest = {}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...(await walk(full)))
    else if (/\.(jpe?g|png|webp)$/i.test(entry.name) && !/-\d+\.webp$/i.test(entry.name)) files.push(full)
  }
  return files
}

const files = await walk(ROOT)

for (const file of files) {
  const image = sharp(file)
  const meta = await image.metadata()
  const width = meta.width ?? 0
  if (!width) continue

  const publicPath = `/${path.relative('public', file).replaceAll('\\', '/')}`
  const base = file.replace(/\.[^.]+$/, '')
  const widths = WIDTHS.filter((value) => value < width)
  if (!widths.includes(Math.min(width, 1600)) && width <= 1600) widths.push(width)
  if (width > 1600) widths.push(1600)
  const unique = [...new Set(widths)].sort((a, b) => a - b)

  for (const target of unique) {
    const out = `${base}-${target}.webp`
    await sharp(file)
      .rotate()
      .resize({ width: target, withoutEnlargement: true })
      .webp({ quality: 74, effort: 5 })
      .toFile(out)
  }

  manifest[publicPath] = unique
  const original = await stat(file)
  console.log(`${publicPath} ${width}px ${Math.round(original.size / 1024)}KB -> ${unique.join(', ')}`)
}

await mkdir(path.resolve('src/lib'), { recursive: true })
await writeFile(
  path.resolve('src/lib/image-manifest.ts'),
  `export const IMAGE_WIDTHS: Record<string, number[]> = ${JSON.stringify(manifest, null, 2)}\n`,
)
