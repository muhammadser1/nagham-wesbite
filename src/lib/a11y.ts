export const A11Y_STORAGE_KEY = 'nagham-a11y'
export const A11Y_EVENT = 'nagham-a11y-change'

export type TextScale = -1 | 0 | 1 | 2 | 3

export type A11yPrefs = {
  textScale: TextScale
  contrast: boolean
  grayscale: boolean
  highlightLinks: boolean
  readableFont: boolean
  textSpacing: boolean
  reduceMotion: boolean
  pauseSlideshows: boolean
  hideCursor: boolean
}

export const DEFAULT_A11Y: A11yPrefs = {
  textScale: 0,
  contrast: false,
  grayscale: false,
  highlightLinks: false,
  readableFont: false,
  textSpacing: false,
  reduceMotion: false,
  pauseSlideshows: false,
  hideCursor: false,
}

const TEXT_ZOOM: Record<TextScale, number> = {
  [-1]: 0.9,
  0: 1,
  1: 1.15,
  2: 1.3,
  3: 1.5,
}

export function loadA11yPrefs(): A11yPrefs {
  try {
    const raw = localStorage.getItem(A11Y_STORAGE_KEY)
    if (!raw) return { ...DEFAULT_A11Y }
    const parsed = JSON.parse(raw) as Partial<A11yPrefs>
    const scale = Number(parsed.textScale)
    return {
      ...DEFAULT_A11Y,
      ...parsed,
      textScale: ([-1, 0, 1, 2, 3] as TextScale[]).includes(scale as TextScale) ? (scale as TextScale) : 0,
    }
  } catch {
    return { ...DEFAULT_A11Y }
  }
}

export function saveA11yPrefs(prefs: A11yPrefs) {
  localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(prefs))
}

export function applyA11yPrefs(prefs: A11yPrefs) {
  const root = document.documentElement
  root.classList.toggle('a11y-contrast', prefs.contrast)
  root.classList.toggle('a11y-grayscale', prefs.grayscale)
  root.classList.toggle('a11y-links', prefs.highlightLinks)
  root.classList.toggle('a11y-readable', prefs.readableFont)
  root.classList.toggle('a11y-spacing', prefs.textSpacing)
  root.classList.toggle('a11y-reduce-motion', prefs.reduceMotion)
  root.classList.toggle('a11y-pause-slideshows', prefs.pauseSlideshows)
  root.classList.toggle('a11y-hide-cursor', prefs.hideCursor)
  root.dataset.a11yText = String(prefs.textScale)
  root.style.setProperty('--a11y-zoom', String(TEXT_ZOOM[prefs.textScale]))
  window.dispatchEvent(new CustomEvent(A11Y_EVENT, { detail: prefs }))
}

export function applyStoredA11y() {
  applyA11yPrefs(loadA11yPrefs())
}

export function prefersReducedMotion() {
  return (
    document.documentElement.classList.contains('a11y-reduce-motion') ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function slideshowsPaused() {
  return document.documentElement.classList.contains('a11y-pause-slideshows') || prefersReducedMotion()
}

export function customCursorDisabled() {
  return document.documentElement.classList.contains('a11y-hide-cursor')
}

export function isFocusableVisible(el: HTMLElement) {
  if (el.hasAttribute('disabled') || el.tabIndex === -1) return false
  if (el.getAttribute('aria-hidden') === 'true' || el.closest('[inert]')) return false
  const style = getComputedStyle(el)
  if (style.visibility === 'hidden' || style.display === 'none') return false
  return el.getClientRects().length > 0
}

export function focusableElements(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>('a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])')].filter(
    isFocusableVisible,
  )
}

export function setInert(nodes: Array<Element | null | undefined>, inert: boolean) {
  for (const node of nodes) {
    if (node instanceof HTMLElement) node.inert = inert
  }
}

export function trapTabKey(root: HTMLElement, event: KeyboardEvent) {
  if (event.key !== 'Tab') return
  const items = focusableElements(root)
  if (!items.length) return
  const first = items[0]
  const last = items[items.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}
