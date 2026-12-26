import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { A11Y_EVENT, customCursorDisabled } from '../lib/a11y'

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const syncCursor = () => {
      document.documentElement.classList.toggle('has-cursor', !customCursorDisabled())
    }
    syncCursor()
    window.addEventListener(A11Y_EVENT, syncCursor)

    const dx = gsap.quickSetter(dot.current, 'x', 'px')
    const dy = gsap.quickSetter(dot.current, 'y', 'px')
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.28, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.28, ease: 'power3' })

    let current: Element | null = null

    const move = (e: PointerEvent) => {
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)

      const target = (e.target as Element | null)?.closest('[data-cursor], a, button') ?? null
      if (target === current) return
      current = target
      const text = target?.getAttribute('data-cursor') ?? ''
      if (label.current) label.current.textContent = text
      ring.current?.classList.toggle('is-label', Boolean(text))
      ring.current?.classList.toggle('is-hover', Boolean(target) && !text)
      dot.current?.classList.toggle('is-hidden', Boolean(text))
    }
    const down = () => ring.current?.classList.add('is-down')
    const up = () => ring.current?.classList.remove('is-down')
    const leave = () => gsap.to([dot.current, ring.current], { opacity: 0, duration: 0.3 })
    const enter = () => gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.3 })

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.addEventListener('mouseleave', leave)
    document.addEventListener('mouseenter', enter)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.removeEventListener('mouseleave', leave)
      document.removeEventListener('mouseenter', enter)
      window.removeEventListener(A11Y_EVENT, syncCursor)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])

  return (
    <>
      <div className="cursor-ring" ref={ring} aria-hidden="true">
        <span ref={label} />
      </div>
      <div className="cursor-dot" ref={dot} aria-hidden="true" />
    </>
  )
}
