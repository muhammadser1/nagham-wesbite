export const MARK_SRC = '/brand/nagham-mark.webp'
const RATIO = 718 / 1042

type Props = {
  className?: string
  height: number
}

export function BrandMark({ className, height }: Props) {
  return (
    <img
      className={className}
      src={MARK_SRC}
      width={Math.round(height * RATIO)}
      height={height}
      alt=""
      aria-hidden="true"
      decoding="async"
      draggable={false}
    />
  )
}
