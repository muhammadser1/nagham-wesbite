import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { MATERIAL_FOCUS_EVENT, MATERIAL_SELECT_EVENT, MATERIALS } from '../lib/content'
import { hasWebGL } from '../lib/webgl'
import { GLBoundary } from './GLBoundary'
import { MaterialsFallback } from './MaterialsFallback'
import { Photo } from './Photo'

const MaterialsGL = lazy(() => import('./MaterialsGL'))

export function Materials() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const [running, setRunning] = useState(false)
  const [glReady, setGlReady] = useState(hasWebGL)
  const first = useRef(true)
  const focusPending = useRef(false)
  const requestedId = useRef<string | null>(null)
  const m = MATERIALS[active]

  const focusActiveMaterial = () => {
    const requested = requestedId.current
    const index = requested ? MATERIALS.findIndex((mat) => mat.id === requested) : -1
    const items = root.current?.querySelectorAll<HTMLElement>('.mat-item')
    const chips = root.current?.querySelectorAll<HTMLElement>('.materials__chips button')
    const desktop = index >= 0 ? items?.[index] : root.current?.querySelector<HTMLElement>('.mat-item.is-active')
    const chip = index >= 0 ? chips?.[index] : root.current?.querySelector<HTMLElement>('.materials__chips button.is-active')
    const selected = desktop?.classList.contains('is-active') || chip?.classList.contains('is-active')
    if (requested && !selected) return false
    const target =
      desktop && desktop.offsetParent
        ? desktop
        : chip && chip.offsetParent
          ? chip
          : root.current
    target?.focus({ preventScroll: true })
    return true
  }
  const fallback = <MaterialsFallback materials={MATERIALS} active={active} onSelect={setActive} />

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const visibility = ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => setRunning(self.isActive),
      })
      setRunning(visibility.isActive)
      gsap.from(q('.materials__title .line > span'), {
        yPercent: 110,
        duration: 1.4,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: q('.materials__title'), start: 'top 80%' },
      })
      gsap.from(q('.mat-item'), {
        opacity: 0,
        x: -30,
        duration: 1,
        stagger: 0.08,
        scrollTrigger: { trigger: q('.materials__list'), start: 'top 80%' },
      })
      gsap.from(q('.materials__stage'), {
        opacity: 0,
        y: 60,
        duration: 1.6,
        scrollTrigger: { trigger: q('.materials__stage'), start: 'top 85%' },
      })
    },
    { scope: root },
  )

  useEffect(() => {
    const onSelect = (event: Event) => {
      const id = (event as CustomEvent<string>).detail
      const index = MATERIALS.findIndex((mat) => mat.id === id)
      if (index >= 0) {
        requestedId.current = id
        setActive(index)
      }
    }
    const onFocus = () => {
      focusPending.current = true
      requestAnimationFrame(() => {
        if (!focusPending.current) return
        if (focusActiveMaterial()) focusPending.current = false
      })
    }
    window.addEventListener(MATERIAL_SELECT_EVENT, onSelect)
    window.addEventListener(MATERIAL_FOCUS_EVENT, onFocus)
    return () => {
      window.removeEventListener(MATERIAL_SELECT_EVENT, onSelect)
      window.removeEventListener(MATERIAL_FOCUS_EVENT, onFocus)
    }
  }, [])

  useLayoutEffect(() => {
    if (!focusPending.current) return
    if (focusActiveMaterial()) focusPending.current = false
  }, [active])

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const q = gsap.utils.selector(root)
    gsap.fromTo(
      q('.materials__info .anim'),
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.9, stagger: 0.06, ease: 'power3.out', overwrite: true },
    )
  }, [active])

  return (
    <section
      id="materials"
      className="materials"
      ref={root}
      tabIndex={-1}
      data-theme="light"
      style={{ ['--mat-tone' as string]: m.tone }}
    >
      <header className="materials__head">
        <span className="eyebrow">(04) — The Palette</span>
        <h2 className="materials__title">
          <span className="line">
            <span>Ten materials,</span>
          </span>
          <span className="line">
            <span>
              one quiet <em>language.</em>
            </span>
          </span>
        </h2>
      </header>

      <div className="materials__body">
        <ol className="materials__list">
          {MATERIALS.map((mat, i) => (
            <li key={mat.id}>
              <button
                className={`mat-item ${i === active ? 'is-active' : ''}`}
                onClick={() => setActive(i)}
                onMouseEnter={() => window.matchMedia('(hover: hover)').matches && setActive(i)}
                aria-pressed={i === active}
              >
                <span className="mat-item__n">{String(i + 1).padStart(2, '0')}</span>
                <span className="mat-item__name">{mat.name}</span>
                <span className="mat-item__swatch" style={{ background: mat.tone }} />
              </button>
            </li>
          ))}
        </ol>

        <div className="materials__stage" data-cursor="Explore">
          <p className="visually-hidden">
            Material samples are shown here. Use the material list or sample buttons to change the selected material.
            The three-dimensional view is decorative.
          </p>
          <div className="materials__halo" />
          {glReady ? (
            <GLBoundary fallback={fallback} onError={() => setGlReady(false)}>
              <Suspense fallback={fallback}>
                <MaterialsGL
                  materials={MATERIALS}
                  active={active}
                  onSelect={setActive}
                  running={running}
                  onFailure={() => setGlReady(false)}
                />
              </Suspense>
            </GLBoundary>
          ) : (
            fallback
          )}
          <div className="materials__stage-caption">
            <span>{m.latin}</span>
            <span>
              Sample {String(active + 1).padStart(2, '0')} / {String(MATERIALS.length).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="materials__info" key="info">
          <h3 className="anim">{m.name}</h3>
          <p className="anim materials__text">{m.text}</p>
          <dl>
            <div className="anim">
              <dt>Origin</dt>
              <dd>{m.origin}</dd>
            </div>
            <div className="anim">
              <dt>Finish</dt>
              <dd>{m.finish}</dd>
            </div>
            <div className="anim">
              <dt>Used in</dt>
              <dd>{m.used}</dd>
            </div>
          </dl>
          <div className="materials__chips">
            {MATERIALS.map((mat, i) => (
              <button
                key={mat.id}
                className={i === active ? 'is-active' : ''}
                onClick={() => setActive(i)}
                aria-label={mat.name}
                aria-pressed={i === active}
              >
                <Photo src={mat.img} alt="" sizes="54px" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
