import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { getLenis, scrollToTarget } from '../lib/smooth'
import { BrandMark } from './BrandMark'
import { IMG } from '../lib/content'
import { isFocusableVisible, prefersReducedMotion, setInert } from '../lib/a11y'
import { CONTACT_INSTAGRAM } from '../lib/statement'
import { Photo } from './Photo'

const LINKS = [
  { id: 'home', label: 'Home', img: IMG.living },
  { id: 'spaces', label: 'Spaces', img: IMG.kitchen },
  { id: 'studio', label: 'The Studio', img: IMG.lounge },
  { id: 'concept', label: 'Concept', img: IMG.kitchenSketch },
  { id: 'materials', label: 'Materials', img: IMG.travertine },
  { id: 'contact', label: 'Contact', img: IMG.bedroom },
]

export function Nav({ ready }: { ready: boolean }) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState(0)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const burgerRef = useRef<HTMLButtonElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const restoreFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!ready) return
    gsap.fromTo(
      navRef.current,
      { yPercent: -120, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 1.05, ease: 'expo.out', delay: 0.35 },
    )
    const triggers = gsap.utils.toArray<HTMLElement>('[data-theme]').map((section) =>
      ScrollTrigger.create({
        trigger: section,
        start: 'top 40px',
        end: 'bottom 40px',
        onToggle: (self) => self.isActive && setTheme(section.dataset.theme as 'dark' | 'light'),
      }),
    )
    return () => triggers.forEach((t) => t.kill())
  }, [ready])

  useEffect(() => {
    const lenis = getLenis()
    if (!ready || !lenis) return
    const onScroll = ({ scroll, direction }: { scroll: number; direction: number }) => {
      setScrolled(scroll > 80)
      if (direction !== 0) setHidden(direction > 0 && scroll > window.innerHeight * 0.5)
    }
    lenis.on('scroll', onScroll)
    return () => lenis.off('scroll', onScroll)
  }, [ready])

  useEffect(() => {
    const m = menuRef.current!
    const reduced = prefersReducedMotion()
    const links = m.querySelectorAll('.menu__link-label')
    const extras = m.querySelectorAll('.menu__aside > *')
    tl.current = gsap.timeline({ paused: true })
    if (reduced) {
      tl.current.set(m, { visibility: 'visible', clipPath: 'inset(0% 0% 0% 0%)' })
    } else {
      tl.current
        .set(m, { visibility: 'visible' })
        .fromTo(m, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.72, ease: 'expo.inOut' })
        .fromTo(
          m.querySelector('.menu__visual'),
          { clipPath: 'inset(0% 0% 0% 100%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.82, ease: 'expo.inOut' },
          0.08,
        )
        .fromTo(links, { yPercent: 110 }, { yPercent: 0, duration: 0.64, stagger: 0.04, ease: 'expo.out' }, 0.2)
        .fromTo(extras, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.48, stagger: 0.05, ease: 'power2.out' }, 0.38)
    }
  }, [])

  const mounted = useRef(false)
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    const lenis = getLenis()
    if (open) {
      restoreFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : burgerRef.current
      tl.current?.timeScale(1).play()
      lenis?.stop()
      document.documentElement.classList.add('is-menu')
      setInert([document.getElementById('main'), document.querySelector('.a11y-widget')], true)
      requestAnimationFrame(() => burgerRef.current?.focus())
    } else {
      tl.current?.timeScale(1.5).reverse()
      lenis?.start()
      document.documentElement.classList.remove('is-menu')
      setInert([document.getElementById('main'), document.querySelector('.a11y-widget')], false)
      restoreFocus.current?.focus()
    }
    return () => {
      document.documentElement.classList.remove('is-menu')
      setInert([document.getElementById('main'), document.querySelector('.a11y-widget')], false)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
        return
      }
      if (e.key !== 'Tab') return
      const root = menuRef.current
      const nav = navRef.current
      if (!root || !nav) return
      const items = [...nav.querySelectorAll<HTMLElement>('button, a'), ...root.querySelectorAll<HTMLElement>('button, a')].filter(
        isFocusableVisible,
      )
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    const target = id === 'home' ? 0 : `#${id}`
    setTimeout(() => scrollToTarget(target), open ? 560 : 0)
  }

  return (
    <>
      <header
        ref={navRef}
        className={`nav nav--${open ? 'dark' : theme} ${hidden && !open ? 'is-hidden' : ''} ${
          scrolled && !open && theme === 'light' ? 'is-solid' : ''
        } ${open ? 'is-open' : ''}`}
      >
        <button className="nav__brand" onClick={() => go('home')} data-cursor="Home" aria-label="Nagham Interior Design, back to top">
          <BrandMark className="nav__mark" height={30} />
          <span className="nav__word">Nagham</span>
          <span className="nav__sub">Interior Design</span>
        </button>
        <nav className="nav__links" aria-label="Primary">
          {LINKS.filter((l) => l.id !== 'home' && l.id !== 'contact').map((l) => (
            <button key={l.id} className="nav__link" onClick={() => go(l.id)}>
              <span data-text={l.label === 'The Studio' ? 'Studio' : l.label}>{l.label === 'The Studio' ? 'Studio' : l.label}</span>
            </button>
          ))}
        </nav>
        <div className="nav__actions">
          <a
            className="nav__cta"
            href={CONTACT_INSTAGRAM}
            target="_blank"
            rel="noreferrer"
            data-cursor="Enquire"
          >
            <span>Book a consultation</span>
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
          <button
            ref={burgerRef}
            className={`nav__burger ${open ? 'is-open' : ''}`}
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="site-menu"
          >
            <span className="nav__burger-label">{open ? 'Close' : 'Menu'}</span>
            <span className="nav__burger-lines">
              <i />
              <i />
            </span>
          </button>
        </div>
      </header>

      <div
        className="menu"
        id="site-menu"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="menu__panel">
          <nav className="menu__nav" aria-label="Menu">
            <ul className="menu__list">
              {LINKS.map((l, i) => (
                <li key={l.id}>
                  <button
                    className={`menu__link ${hover === i ? 'is-hover' : ''}`}
                    onClick={() => go(l.id)}
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    tabIndex={open ? 0 : -1}
                  >
                    <span className="menu__link-mask">
                      <span className="menu__link-label">{l.label}</span>
                    </span>
                    <span className="menu__arrow" aria-hidden="true">
                      →
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="menu__aside">
              <a
                className="menu__book"
                href={CONTACT_INSTAGRAM}
                target="_blank"
                rel="noreferrer"
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
              >
                Book a Consultation
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
              <a href={CONTACT_INSTAGRAM} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>
                Instagram
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
              <a href="/accessibility" tabIndex={open ? 0 : -1}>
                Accessibility
              </a>
            </div>
          </nav>
          <div className="menu__visual" aria-hidden="true">
            {LINKS.map((l, i) => (
              <Photo key={l.id} src={l.img} alt="" sizes="55vw" className={hover === i ? 'is-active' : ''} />
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
