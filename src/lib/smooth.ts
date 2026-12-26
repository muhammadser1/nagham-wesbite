import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap'
import { prefersReducedMotion } from './a11y'

let lenis: Lenis | null = null

export function initSmoothScroll() {
  if (lenis) return lenis
  const reduced = prefersReducedMotion()
  lenis = new Lenis({
    lerp: reduced ? 1 : 0.085,
    wheelMultiplier: 0.9,
    smoothWheel: !reduced,
  })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis?.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
  if (import.meta.env.DEV) (window as unknown as { __lenis: Lenis }).__lenis = lenis
  return lenis
}

export function getLenis() {
  return lenis
}

export function scrollToTarget(
  target: string | number | HTMLElement,
  options?: { offset?: number; onComplete?: () => void },
) {
  const reduced = prefersReducedMotion()
  const duration = reduced ? 0 : 2.2
  if (lenis) {
    lenis.scrollTo(target, {
      duration,
      offset: options?.offset ?? 0,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      onComplete: options?.onComplete,
    })
    return
  }
  const node = typeof target === 'string' ? document.querySelector(target) : target
  if (typeof node === 'number') {
    window.scrollTo({ top: node, behavior: reduced ? 'auto' : 'smooth' })
  } else if (node instanceof HTMLElement) {
    const top = node.getBoundingClientRect().top + window.scrollY + (options?.offset ?? 0)
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
  }
  if (options?.onComplete) window.setTimeout(options.onComplete, reduced ? 0 : 500)
}
