// One-off asset pipeline: node scripts/brand-assets.mjs
import { readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import potrace from 'potrace'

const FACE_LUM = Number(process.env.FACE_LUM ?? 58)
const SMOOTH = Number(process.env.SMOOTH ?? 7)

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// Square-window min/max filter (separable), used for erode / dilate on a 0..1 mask.
function morph(src, W, H, r, op) {
  const pick = op === 'min' ? Math.min : Math.max
  const tmp = new Float32Array(W * H)
  const dst = new Float32Array(W * H)
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let v = src[y * W + x]
      for (let k = Math.max(0, x - r); k <= Math.min(W - 1, x + r); k++) v = pick(v, src[y * W + k])
      tmp[y * W + x] = v
    }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let v = tmp[y * W + x]
      for (let k = Math.max(0, y - r); k <= Math.min(H - 1, y + r); k++) v = pick(v, tmp[k * W + x])
      dst[y * W + x] = v
    }
  return dst
}

function boxBlur(src, W, H, r) {
  const tmp = new Float32Array(W * H)
  const dst = new Float32Array(W * H)
  const n = r * 2 + 1
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let s = 0
      for (let k = -r; k <= r; k++) s += src[y * W + Math.min(W - 1, Math.max(0, x + k))]
      tmp[y * W + x] = s / n
    }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let s = 0
      for (let k = -r; k <= r; k++) s += tmp[Math.min(H - 1, Math.max(0, y + k)) * W + x]
      dst[y * W + x] = s / n
    }
  return dst
}

async function logo() {
  const { data, info } = await sharp('scripts/src-logo.jpg').raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  const raw = new Float32Array(W * H)
  const lit = new Float32Array(W * H)
  for (let i = 0, p = 0; i < data.length; i += 3, p++) {
    const r = data[i], g = data[i + 1], b = data[i + 2]
    const max = Math.max(r, g, b), min = Math.min(r, g, b)
    const sat = max ? (max - min) / max : 0
    // Bronze sits near hue ratio 0.45; the backdrop (~0.55) and cast shadows (0.65+) lean olive.
    const hue = max - min > 4 ? (g - b) / (r - b || 1) : 1
    raw[p] = smooth(0.32, 0.4, sat) * (1 - smooth(0.55, 0.64, hue))
    lit[p] = raw[p] > 0.5 && 0.3 * r + 0.59 * g + 0.11 * b > FACE_LUM ? 1 : 0
  }
  // The front face carries the logo's true geometry; side walls and contact shadows are rendering.
  let face = morph(morph(lit, W, H, 3, 'min'), W, H, 3, 'max')
  face = morph(morph(face, W, H, 2, 'max'), W, H, 2, 'min')
  // The swoosh tucks against the right stem here; only the cast shadow separates them.
  const closed = morph(morph(face, W, H, 9, 'max'), W, H, 9, 'min')
  for (let y = 560; y < 650; y++) for (let x = 585; x < 660; x++) face[y * W + x] = closed[y * W + x]
  const softFace = boxBlur(boxBlur(face, W, H, SMOOTH), W, H, SMOOTH)
  face = softFace.map((v) => (v > 0.5 ? 1 : 0))
  const maskPng = await sharp(Buffer.from(face.map((v) => (v ? 0 : 255))), { raw: { width: W, height: H, channels: 1 } })
    .png()
    .toBuffer()
  await sharp(maskPng).toFile('scripts/face-mask.png')

  const d = await new Promise((resolve, reject) => {
    const tracer = new potrace.Potrace({ turdSize: 400, optTolerance: 0.8, alphaMax: 1.1, threshold: 128 })
    tracer.loadImage(maskPng, (err) => (err ? reject(err) : resolve(tracer.getPathTag().match(/ d="([^"]+)"/)[1])))
  })
  await writeFile('scripts/mark-path.txt', d)

  const photo = (await readFile('scripts/src-logo.jpg')).toString('base64')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W * 2}" height="${H * 2}" viewBox="0 0 ${W} ${H}">
    <defs><clipPath id="m"><path d="${d}" fill-rule="evenodd"/></clipPath></defs>
    <image width="${W}" height="${H}" xlink:href="data:image/jpeg;base64,${photo}" clip-path="url(#m)"/>
  </svg>`
  const png = await sharp(Buffer.from(svg)).png().toBuffer()

  // Mark only (N + dot), without the "Interior Design" line beneath.
  const markBox = { left: 600, top: 400, width: 840, height: 1140 }
  const cropped = await sharp(png).extract(markBox).png().toBuffer()
  const mark = await sharp(cropped).trim({ threshold: 1 }).png().toBuffer({ resolveWithObject: true })
  console.log('mark trimmed', mark.info.width, mark.info.height)
  await sharp(mark.data).png({ compressionLevel: 9 }).toFile('public/brand/nagham-mark.png')
  await sharp(mark.data).webp({ quality: 92, alphaQuality: 100 }).toFile('public/brand/nagham-mark.webp')

  const square = async (size, pad, background) =>
    sharp({ create: { width: size, height: size, channels: 4, background } })
      .composite([
        {
          input: await sharp(mark.data)
            .resize({ width: size - pad * 2, height: size - pad * 2, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .toBuffer(),
          gravity: 'center',
        },
      ])
      .png()
  await (await square(64, 4, { r: 0, g: 0, b: 0, alpha: 0 })).toFile('public/brand/favicon-64.png')
  await (await square(180, 30, { r: 18, g: 13, b: 9, alpha: 1 })).toFile('public/brand/apple-touch-icon.png')

  // Previews for checking the matte on dark and light grounds.
  for (const [name, bgc] of [['dark', { r: 18, g: 13, b: 9, alpha: 1 }], ['light', { r: 243, g: 237, b: 228, alpha: 1 }]]) {
    await sharp({ create: { width: mark.info.width + 80, height: mark.info.height + 80, channels: 4, background: bgc } })
      .composite([{ input: mark.data, gravity: 'center' }])
      .png()
      .toFile(`scripts/preview-${name}.png`)
  }
}

async function hero() {
  const src = sharp('scripts/src-living.jpg')
  const meta = await src.metadata()
  console.log('living', meta.width, meta.height)
  await sharp('scripts/src-living.jpg')
    .resize({ width: meta.width * 2, kernel: 'lanczos3' })
    .sharpen({ sigma: 0.8, m1: 0.6, m2: 1.4 })
    .webp({ quality: 82, smartSubsample: true })
    .toFile('public/images/home-living.webp')
}

await logo()
await hero()
