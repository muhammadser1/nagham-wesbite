import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/a11y'

const WORDS = [
  'Travertine',
  'Feature stone',
  'Fluted oak',
  'Oak veneer',
  'Granite',
  'Champagne bronze',
  'Bouclé',
  'Linen',
  'Walnut',
  'Clay plaster',
  'Warm light',
]

export function Marquee() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const track = root.current!.querySelector('.marquee__track')
      const loop = gsap.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 })
      let dir = 1
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = self.getVelocity()
          dir = self.direction
          gsap.to(loop, { timeScale: dir * (1 + Math.min(Math.abs(v) / 300, 6)), duration: 0.2, overwrite: true })
          gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.2, overwrite: false })
        },
      })
    },
    { scope: root },
  )

  const row = (
    <div className="marquee__row">
      {WORDS.map((w) => (
        <span key={w}>
          {w}
          <i aria-hidden="true" />
        </span>
      ))}
    </div>
  )

  return (
    <div className="marquee" ref={root} aria-hidden="true" data-theme="light">
      <div className="marquee__track">
        {row}
        {row}
      </div>
    </div>
  )
}
