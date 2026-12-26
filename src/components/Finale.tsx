import { useEffect, useRef, type ReactNode } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { IMG } from '../lib/content'
import { scrollToTarget } from '../lib/smooth'
import { CONTACT_INSTAGRAM } from '../lib/statement'
import { BrandMark } from './BrandMark'
import { Photo } from './Photo'

function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (!window.matchMedia('(hover: hover)').matches) return
    const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.4)' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.4)' })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      xTo((e.clientX - (r.left + r.width / 2)) * 0.35)
      yTo((e.clientY - (r.top + r.height / 2)) * 0.35)
    }
    const leave = () => {
      xTo(0)
      yTo(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [])
  return (
    <a
      ref={ref}
      className={className}
      href={CONTACT_INSTAGRAM}
      target="_blank"
      rel="noreferrer"
      data-cursor="Book"
    >
      {children}
    </a>
  )
}

export function Finale() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const frame = q('.finale__frame')[0] as HTMLElement
      const stage = q('.finale__stage')[0] as HTMLElement

      const arch = () => {
        const r = frame.getBoundingClientRect()
        const s = stage.getBoundingClientRect()
        const top = r.top - s.top
        const left = r.left - s.left
        const rad = r.width / 2
        return `inset(${top}px ${s.width - left - r.width}px ${s.height - top - r.height}px ${left}px round ${rad}px ${rad}px 0px 0px)`
      }

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * 1.6}`,
          scrub: 1,
          pin: stage,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })
      tl.fromTo(q('.finale__window'), { clipPath: arch }, { clipPath: 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)', duration: 1, ease: 'power2.inOut' }, 0)
        .fromTo(q('.finale__window img'), { scale: 1.35 }, { scale: 1.02, duration: 1.4, ease: 'power2.out' }, 0)
        .to(q('.finale__pre'), { opacity: 0, y: -30, duration: 0.4 }, 0)
        .fromTo(q('.finale__shade'), { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.6)
        .fromTo(q('.finale__title .line > span'), { yPercent: 115 }, { yPercent: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out' }, 0.8)
        .fromTo(q('.finale__content-fade'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.08 }, 1.1)
        .to({}, { duration: 0.3 })
    },
    { scope: root },
  )

  return (
    <section id="contact" className="finale" ref={root} data-theme="dark">
      <div className="finale__stage">
        <p className="finale__pre">
          <span className="eyebrow">(05) — Begin</span>
          <span>The evening light, the last room.</span>
        </p>
        <div className="finale__frame" aria-hidden="true" />
        <div className="finale__window">
          <Photo src={IMG.lounge} alt="A dusk-lit lounge with a glowing oak media wall" sizes="100vw" loading="lazy" decoding="async" />
          <div className="finale__shade" />
        </div>

        <div className="finale__content">
          <h2 className="finale__title">
            <span className="line">
              <span>Let us compose</span>
            </span>
            <span className="line">
              <span>
                <em>your</em> home.
              </span>
            </span>
          </h2>
          <div className="finale__cta finale__content-fade">
            <Magnetic className="finale__btn">
              <span>Book a private consultation</span>
              <i>→</i>
              <span className="visually-hidden"> (opens in a new tab)</span>
            </Magnetic>
          </div>
          <div className="finale__details finale__content-fade">
            <div>
              <span>Follow</span>
              <a href={CONTACT_INSTAGRAM} target="_blank" rel="noreferrer">
                @nagham_interior_design
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>

        <footer className="finale__foot finale__content-fade">
          <div className="finale__brand">
            <BrandMark height={24} />
            <span>Nagham Interior Design © 2026</span>
          </div>
          <span className="arabic" lang="ar">
            نغم
          </span>
          <div className="finale__a11y">
            <a href="/accessibility">Accessibility statement</a>
            <a href="/accessibility" lang="he">
              הצהרת נגישות
            </a>
            <a href="/accessibility" lang="ar">
              تصريح إمكانية الوصول
            </a>
          </div>
          <button onClick={() => scrollToTarget(0)} data-cursor="Top">
            Back to top ↑
          </button>
        </footer>
      </div>
    </section>
  )
}
