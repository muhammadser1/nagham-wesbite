import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { focusSelectedMaterial, IMG, selectMaterial } from '../lib/content'
import { scrollToTarget } from '../lib/smooth'
import { Photo } from './Photo'

const HOTSPOTS = [
  { x: 50, y: 70, label: 'Granite island', mat: 'Bianco Fleck, polished', materialId: 'granite' },
  { x: 18, y: 38, label: 'Oak joinery', mat: 'Quercus robur, matt oil', materialId: 'oak' },
  { x: 40, y: 86, label: 'Bouclé stools', mat: 'Looped wool, undyed', materialId: 'boucle' },
  { x: 42, y: 50, label: 'Travertine splashback', mat: 'Roman Classico, honed', materialId: 'travertine' },
  {
    x: 60,
    y: 44,
    label: 'Cove light',
    mat: '2700K, concealed',
    detail: 'Warm light washed along the oak joinery, hidden from view.',
  },
] as const

function openMaterials(materialId: string) {
  selectMaterial(materialId)
  ScrollTrigger.refresh()
  const section = document.getElementById('materials')
  if (!section) return
  scrollToTarget(section, {
    offset: -12,
    onComplete: () => focusSelectedMaterial(),
  })
}

export function Concept() {
  const root = useRef<HTMLElement>(null)
  const [openInfo, setOpenInfo] = useState<string | null>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const lines = q('.blueprint path, .blueprint line') as unknown as SVGGeometryElement[]
      lines.forEach((l) => {
        const len = l.getTotalLength()
        l.style.strokeDasharray = `${len}`
        l.style.strokeDashoffset = `${len}`
      })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * 2.6}`,
          scrub: 1,
          pin: q('.concept__stage')[0],
          anticipatePin: 1,
        },
      })

      tl.to(lines, { strokeDashoffset: 0, duration: 0.8, stagger: 0.04 }, 0)
        .fromTo(q('.concept__label--a'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 }, 0.1)
        .fromTo(q('.concept__sketch'), { scale: 1.12 }, { scale: 1, duration: 1.2 }, 0)
        .fromTo(
          q('.concept__real'),
          { clipPath: 'inset(0% 0% 0% 100%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'power1.inOut' },
          1,
        )
        .fromTo(q('.concept__real img'), { scale: 1.12 }, { scale: 1, duration: 1.9, ease: 'power1.out' }, 1)
        .fromTo(q('.concept__divider'), { left: '100%', opacity: 1 }, { left: '0%', duration: 1.6, ease: 'power1.inOut' }, 1)
        .to(q('.concept__divider'), { opacity: 0, duration: 0.15 }, 2.5)
        .to(q('.blueprint'), { opacity: 0, duration: 0.6 }, 1.4)
        .to(q('.concept__label--a'), { opacity: 0, y: -20, duration: 0.3 }, 1.6)
        .fromTo(q('.concept__label--b'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 }, 2.2)
        .fromTo(
          q('.concept__word--a'),
          { yPercent: 0, opacity: 1 },
          { yPercent: -100, opacity: 0, duration: 0.5, ease: 'power2.inOut' },
          1.6,
        )
        .fromTo(
          q('.concept__word--b'),
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power2.inOut' },
          1.6,
        )
        .fromTo(
          q('.hotspot'),
          { opacity: 0, scale: 0.4 },
          { opacity: 1, scale: 1, duration: 0.3, stagger: 0.1, ease: 'back.out(2)' },
          2.6,
        )
        .to({}, { duration: 0.4 })
    },
    { scope: root },
  )

  useEffect(() => {
    if (!openInfo) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenInfo(null)
    }
    const onPointer = (event: PointerEvent) => {
      const target = event.target
      if (target instanceof Element && target.closest('.hotspot--info')) return
      setOpenInfo(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [openInfo])

  return (
    <section id="concept" className="concept" ref={root} data-theme="light">
      <div className="concept__stage">
        <header className="concept__head">
          <span className="eyebrow">(03) — Concept to Reality</span>
          <h2 className="concept__title">
            Every room begins
            <span className="concept__swap">
              <span className="concept__word concept__word--a">
                as a single <em>line.</em>
              </span>
              <span className="concept__word concept__word--b">
                and ends in <em>light.</em>
              </span>
            </span>
          </h2>
          <span className="concept__project">Villa Rima · Kitchen · 2026</span>
        </header>

        <div className="concept__frame" data-cursor="Scroll">
          <div className="concept__sketch">
            <Photo src={IMG.kitchenSketch} alt="Hand-drawn perspective of the Villa Rima kitchen" sizes="100vw" loading="lazy" decoding="async" />
          </div>
          <div className="concept__real">
            <Photo src={IMG.kitchen} alt="The finished Villa Rima kitchen in oak and granite" sizes="100vw" loading="lazy" decoding="async" />
          </div>

          <svg className="blueprint" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
            <line x1="40" y1="40" x2="160" y2="40" />
            <line x1="40" y1="40" x2="40" y2="160" />
            <line x1="1560" y1="40" x2="1440" y2="40" />
            <line x1="1560" y1="40" x2="1560" y2="160" />
            <line x1="40" y1="860" x2="160" y2="860" />
            <line x1="40" y1="860" x2="40" y2="740" />
            <line x1="1560" y1="860" x2="1440" y2="860" />
            <line x1="1560" y1="860" x2="1560" y2="740" />
            <path d="M270 520 H1340" />
            <path d="M270 505 V535 M1340 505 V535" />
            <path d="M800 0 V900" strokeDasharray="6 10" />
            <path d="M0 450 H1600" />
          </svg>

          <div className="concept__divider">
            <span>Concept</span>
            <i />
            <span>Reality</span>
          </div>

          <span className="concept__label concept__label--a">Hand drawing · Graphite on cotton</span>
          <span className="concept__label concept__label--b">Completed · Photographed at 9:40 am</span>

          {HOTSPOTS.map((h) => {
            const informational = !('materialId' in h)
            const open = informational && openInfo === h.label
            const activate = () => {
              if ('materialId' in h) {
                setOpenInfo(null)
                openMaterials(h.materialId)
                return
              }
              setOpenInfo((current) => (current === h.label ? null : h.label))
            }
            return (
              <button
                key={h.label}
                type="button"
                className={`hotspot${informational ? ' hotspot--info' : ''}${h.x < 30 ? ' hotspot--start' : ''}${h.x > 55 ? ' hotspot--flip' : ''}${open ? ' is-open' : ''}`}
                style={{ left: `${h.x}%`, top: `${h.y}%` }}
                onClick={activate}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return
                  event.preventDefault()
                  if (event.repeat) return
                  activate()
                }}
                data-cursor={informational ? 'Light' : 'Material'}
                aria-expanded={informational ? open : undefined}
                aria-label={
                  informational
                    ? `${h.label}: ${h.mat}. ${h.detail}`
                    : `${h.label}: ${h.mat}. View materials`
                }
              >
                <i />
                <span>
                  <b>{h.label}</b>
                  {h.mat}
                  {informational ? <em>{h.detail}</em> : null}
                </span>
              </button>
            )
          })}
        </div>

        <footer className="concept__foot">
          <p>
            Each project begins on paper. Proportion, joinery and light are resolved by hand — then
            translated, millimetre by millimetre, into stone and timber.
          </p>
          <div className="concept__steps">
            <span>Survey</span>
            <span>Sketch</span>
            <span>Material</span>
            <span>Build</span>
          </div>
        </footer>
      </div>
    </section>
  )
}
