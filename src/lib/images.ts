import { IMAGE_WIDTHS } from './image-manifest'

export function webpSrc(src: string, width: number) {
  return src.replace(/\.[^.]+$/, `-${width}.webp`)
}

export function imageSrcSet(src: string) {
  const widths = IMAGE_WIDTHS[src]
  if (!widths?.length) return undefined
  return widths.map((width) => `${webpSrc(src, width)} ${width}w`).join(', ')
}

export function textureSrc(src: string) {
  const widths = IMAGE_WIDTHS[src]
  if (!widths?.length) return src
  const pick = widths.find((width) => width >= 800) ?? widths[widths.length - 1]
  return webpSrc(src, pick)
}

export const HERO_SRCSET = imageSrcSet('/images/hero-living.jpg')
