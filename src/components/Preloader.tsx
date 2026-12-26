import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { HOME_IMG } from '../lib/content'
import { HERO_SRCSET } from '../lib/images'
import { prefersReducedMotion, setInert } from '../lib/a11y'
import { MARK_SRC } from './BrandMark'

type Props = {
  /** Fired as the loader starts to leave, so the hero can appear underneath. */
  onReveal: () => void
  /** Fired once the loader can unmount. */
  onDone: () => void
}

function preload(src: string, srcSet?: string, sizes?: string) {
  return new Promise<void>((resolve) => {
    const img = new Image()
    if (srcSet) {
      img.srcset = srcSet
      img.sizes = sizes ?? '100vw'
    }
    img.src = src
    img.decode().then(resolve, resolve)
  })
}

export function Preloader({ onReveal, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  const barRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = root.current!
    const q = gsap.utils.selector(el)
    const reduced = prefersReducedMotion()
    const full = !reduced
    const introTime = 3.2
    el.classList.toggle('is-full', full)
    document.documentElement.classList.add('is-loading')
    setInert([document.querySelector('.a11y-widget')], true)

    const critical = [preload(HOME_IMG, HERO_SRCSET, '100vw'), preload(MARK_SRC), document.fonts?.ready ?? Promise.resolve()]
    const loaded = { value: 0 }
    const clock = { value: 0 }
    let done = 0
    let cancelled = false

    const render = () => {
      const v = Math.min(loaded.value, clock.value)
      if (countRef.current) countRef.current.textContent = `${Math.round(v)}%`
      if (barRef.current) barRef.current.style.transform = `scaleX(${v / 100})`
    }

    if (full) {
      gsap.set(q('.preloader__mark'), { opacity: 0, y: 22 })
      gsap.set(q('.preloader__char > span'), { yPercent: 120 })
      gsap.set(q('.preloader__rule'), { opacity: 0, scaleX: 0 })
      gsap.set(q('.preloader__meta'), { opacity: 0, y: 10 })
      gsap.set(q('.preloader__foot'), { opacity: 0 })
      gsap.set(q('.preloader__sheen'), { xPercent: -120 })
    }

    const intro = gsap.timeline({ paused: true })
    if (full) {
      intro
        .to(clock, { value: 100, duration: introTime, ease: 'power1.inOut', onUpdate: render }, 0)
        .to(q('.preloader__mark'), { opacity: 1, y: 0, duration: 1.15, ease: 'power3.out' }, 0)
        .fromTo(q('.preloader__sheen'), { xPercent: -120 }, { xPercent: 120, duration: 1.15, ease: 'power2.inOut' }, 0.55)
        .to(q('.preloader__char > span'), { yPercent: 0, duration: 0.85, stagger: 0.08, ease: 'power3.out' }, 0.7)
        .to(q('.preloader__rule'), { opacity: 1, scaleX: 1, duration: 0.6, ease: 'power2.out' }, 1.45)
        .to(q('.preloader__meta'), { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, 1.6)
        .fromTo(q('.preloader__sheen'), { xPercent: -120 }, { xPercent: 120, duration: 1.2, ease: 'power1.inOut' }, 2.05)
        .to(q('.preloader__foot'), { opacity: 1, duration: 0.55, ease: 'power2.out' }, 0.25)
      intro.play()
    } else {
      clock.value = 100
      loaded.value = 100
      render()
    }

    critical.forEach((p) =>
      p.then(() => {
        done += 1
        gsap.to(loaded, {
          value: (done / critical.length) * 100,
          duration: 0.35,
          ease: 'power2.out',
          onUpdate: render,
        })
      }),
    )

    const finish = () => {
      document.documentElement.classList.remove('is-loading')
      onDone()
    }

    const leave = () => {
      if (cancelled) return
      const out = gsap.timeline({ onComplete: finish })

      if (!full) {
        out.add(onReveal, 0).to(el, { opacity: 0, duration: reduced ? 0.35 : 0.45, ease: 'power1.inOut' }, 0)
        return
      }

      const left = q('.preloader__door--l')
      const right = q('.preloader__door--r')
      out
        .to(q('.preloader__stage'), { opacity: 0, duration: 0.38, ease: 'power2.in' }, 0)
        .add(onReveal, 0.28)
        .to(left, { xPercent: -101, duration: 0.85, ease: 'power3.inOut' }, 0.32)
        .to(right, { xPercent: 101, duration: 0.85, ease: 'power3.inOut' }, 0.32)
    }

    Promise.all([...critical, full ? intro.then() : Promise.resolve()]).then(() => {
      if (cancelled) return
      if (full) gsap.to(loaded, { value: 100, duration: 0.2, onUpdate: render, onComplete: leave })
      else leave()
    })

    return () => {
      cancelled = true
      intro.kill()
      document.documentElement.classList.remove('is-loading')
      setInert([document.querySelector('.a11y-widget')], false)
    }
  }, [onReveal, onDone])

  return (
    <div className="preloader" ref={root} role="status" aria-live="polite" aria-label="Loading Nagham Interior Design">
      <div className="preloader__door preloader__door--l" aria-hidden="true" />
      <div className="preloader__door preloader__door--r" aria-hidden="true" />
      <div className="preloader__stage">
        <div className="preloader__glow" aria-hidden="true" />
        <div className="preloader__inner">
          <div className="preloader__mark">
            <img src={MARK_SRC} alt="" width={86} height={125} decoding="sync" />
            <span className="preloader__glint" aria-hidden="true">
              <span className="preloader__sheen" />
            </span>
          </div>
          <div className="preloader__word" aria-hidden="true">
            {'NAGHAM'.split('').map((c, i) => (
              <span className="preloader__char" key={i}>
                <span>{c}</span>
              </span>
            ))}
          </div>
          <span className="preloader__rule" aria-hidden="true" />
          <p className="preloader__meta">Interior Design</p>
        </div>
        <div className="preloader__foot">
          <span ref={countRef} className="preloader__count">
            0%
          </span>
          <div className="preloader__track">
            <div className="preloader__bar" ref={barRef} />
          </div>
          <span className="preloader__hint">Spaces in harmony.</span>
        </div>
      </div>
    </div>
  )
}
