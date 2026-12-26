import type { ImgHTMLAttributes } from 'react'
import { imageSrcSet } from '../lib/images'

type Props = ImgHTMLAttributes<HTMLImageElement> & {
  src: string
  sizes?: string
}

export function Photo({ src, sizes = '100vw', alt = '', ...rest }: Props) {
  const srcSet = imageSrcSet(src)
  return <img src={src} srcSet={srcSet} sizes={srcSet ? sizes : undefined} alt={alt} {...rest} />
}
