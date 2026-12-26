import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { HOME_IMG } from '../lib/content'
import { Photo } from './Photo'
import { scrollToTarget } from '../lib/smooth'
import { prefersReducedMotion } from '../lib/a11y'

export function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null)
  const reduced = useRef(false)

  useGSAP(
    () => {
      const el = root.current!
      const q = gsap.utils.selector(el)
      reduced.current = prefersReducedMotion()
      gsap.set(q('.home__line > span'), { yPercent: reduced.current ? 0 : 115, opacity: reduced.current ? 0 : 1 })
      gsap.set(q('.home__eyebrow, .home__sub, .home__meta > *'), { opacity: 0, y: reduced.current ? 0 : 16 })
      if (reduced.current) gsap.set(q('.home__frame'), { opacity: 0 })

      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
        })
        .to(q('.home__media'), { yPercent: 22 }, 0)
        .to(q('.home__content'), { yPercent: -30, opacity: 0 }, 0)
        .to(q('.home__meta'), { opacity: 0 }, 0)
    },
    { scope: root },
  )

  useEffect(() => {
    if (!ready) return
    const el = root.current!
    const q = gsap.utils.selector(el)

    if (reduced.current) {
      const tl = gsap
        .timeline()
        .to(q('.home__frame'), { opacity: 1, duration: 0.8, ease: 'power1.out' })
        .to(q('.home__line > span, .home__eyebrow, .home__sub, .home__meta > *'), { opacity: 1, duration: 0.8 }, 0.3)
      return () => {
        tl.kill()
      }
    }

    const drift = gsap.to(q('.home__zoom'), {
      scale: 1.045,
      duration: 22,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
      paused: true,
    })
    const visibility = ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => (self.isActive ? drift.play() : drift.pause()),
    })

    const tl = gsap.timeline({ onComplete: () => visibility.isActive && drift.play() })
    tl.fromTo(q('.home__img'), { scale: 1.12 }, { scale: 1.06, duration: 1.7, ease: 'expo.out' }, 0)
      .to(q('.home__eyebrow'), { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' }, 0.12)
      .to(q('.home__line > span'), { yPercent: 0, duration: 1.15, stagger: 0.08, ease: 'expo.out' }, 0.18)
      .to(q('.home__sub'), { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' }, 0.46)
      .to(q('.home__meta > *'), { opacity: 1, y: 0, duration: 0.85, stagger: 0.07, ease: 'power3.out' }, 0.52)

    let removeMove = () => {}
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const img = el.querySelector('.home__img')
      const xTo = gsap.quickTo(img, 'x', { duration: 1.6, ease: 'power3' })
      const yTo = gsap.quickTo(img, 'y', { duration: 1.6, ease: 'power3' })
      const move = (e: PointerEvent) => {
        xTo((e.clientX / window.innerWidth - 0.5) * -22)
        yTo((e.clientY / window.innerHeight - 0.5) * -14)
      }
      window.addEventListener('pointermove', move)
      removeMove = () => window.removeEventListener('pointermove', move)
    }

    return () => {
      tl.kill()
      drift.kill()
      visibility.kill()
      removeMove()
    }
  }, [ready])

  return (
    <section id="home" className="home" ref={root} data-theme="dark" aria-label="Welcome">
      <div className="home__media">
        <div className="home__frame">
          <div className="home__zoom">
            <Photo
              className="home__img"
              src={HOME_IMG}
              sizes="100vw"
              width={1280}
              height={720}
              alt="A travertine and fluted-oak living room in soft afternoon light"
              fetchPriority="high"
              decoding="async"
            />
          </div>
          <div className="home__shade" />
        </div>
      </div>

      <div className="home__content">
        <p className="home__eyebrow">Nagham Interior Design</p>
        <h1 className="home__title">
          <span className="home__line">
            <span>Welcome</span>
          </span>
          <span className="home__line">
            <span>
              <em>home.</em>
            </span>
          </span>
        </h1>
        <p className="home__sub">Homes composed in quiet light</p>
      </div>

      <div className="home__meta">
        <p>
          Interior architecture
          <br />& residential design
        </p>
        <button className="home__scroll" onClick={() => scrollToTarget('#spaces')} data-cursor="Explore">
          <span>Scroll to explore</span>
          <i />
        </button>
        <p className="home__meta-r">
          Travertine · Oak · Light
          <br />
          Est. 2019
        </p>
      </div>
    </section>
  )
}
