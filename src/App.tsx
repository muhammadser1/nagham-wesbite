import { useCallback, useEffect, useState } from 'react'
import { ScrollTrigger } from './lib/gsap'
import { initSmoothScroll } from './lib/smooth'
import { prefersReducedMotion } from './lib/a11y'
import { STATEMENT_PATH } from './lib/statement'
import { Preloader } from './components/Preloader'
import { Nav } from './components/Nav'
import { Cursor } from './components/Cursor'
import { Hero } from './components/Hero'
import { Spaces } from './components/Spaces'
import { ExpandingGallery } from './components/ExpandingGallery'
import { Manifesto } from './components/Manifesto'
import { Concept } from './components/Concept'
import { Materials } from './components/Materials'
import { Marquee } from './components/Marquee'
import { Finale } from './components/Finale'
import { SkipLink } from './components/SkipLink'
import { AccessibilityWidget } from './components/AccessibilityWidget'
import { AccessibilityStatement } from './pages/AccessibilityStatement'

function currentPath() {
  return window.location.pathname.replace(/\/$/, '') || '/'
}

export default function App() {
  const [path, setPath] = useState(currentPath)
  const [ready, setReady] = useState(false)
  const [preloading, setPreloading] = useState(true)
  const statement = path === STATEMENT_PATH

  useEffect(() => {
    const onPop = () => setPath(currentPath())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    if (statement) {
      setReady(true)
      setPreloading(false)
      return
    }
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    const lenis = initSmoothScroll()
    lenis.stop()
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    const onResize = () => ScrollTrigger.refresh()
    window.addEventListener('orientationchange', onResize)

    let height = document.body.scrollHeight
    let timer = 0
    const observer = new ResizeObserver(() => {
      const next = document.body.scrollHeight
      if (Math.abs(next - height) < 2) return
      height = next
      clearTimeout(timer)
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 200)
    })
    observer.observe(document.body)

    return () => {
      window.removeEventListener('orientationchange', onResize)
      observer.disconnect()
      clearTimeout(timer)
    }
  }, [statement])

  const handleReveal = useCallback(() => {
    setReady(true)
    if (!prefersReducedMotion()) initSmoothScroll().start()
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [])
  const handleDone = useCallback(() => setPreloading(false), [])

  if (statement) {
    return (
      <>
        <SkipLink />
        <Cursor />
        <AccessibilityStatement />
        <AccessibilityWidget />
      </>
    )
  }

  return (
    <>
      <SkipLink />
      {preloading && <Preloader onReveal={handleReveal} onDone={handleDone} />}
      <Cursor />
      <div className="site-shell" inert={preloading || undefined}>
        <Nav ready={ready} />
        <main id="main" tabIndex={-1}>
          <Hero ready={ready} />
          <Spaces />
          <ExpandingGallery />
          <Manifesto />
          <Concept />
          <Materials />
          <Marquee />
          <Finale />
        </main>
      </div>
      <AccessibilityWidget />
      <div className="grain" aria-hidden="true" />
    </>
  )
}
