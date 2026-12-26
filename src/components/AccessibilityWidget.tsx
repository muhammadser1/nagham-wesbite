import { useEffect, useId, useRef, useState } from 'react'
import {
  A11Y_EVENT,
  DEFAULT_A11Y,
  applyA11yPrefs,
  loadA11yPrefs,
  saveA11yPrefs,
  setInert,
  trapTabKey,
  type A11yPrefs,
  type TextScale,
} from '../lib/a11y'
import { STATEMENT_PATH } from '../lib/statement'

const TOGGLES: { key: keyof Omit<A11yPrefs, 'textScale'>; label: string }[] = [
  { key: 'contrast', label: 'High contrast' },
  { key: 'grayscale', label: 'Grayscale' },
  { key: 'highlightLinks', label: 'Highlight links' },
  { key: 'readableFont', label: 'Readable font' },
  { key: 'textSpacing', label: 'Increase text spacing' },
  { key: 'reduceMotion', label: 'Disable animations' },
  { key: 'pauseSlideshows', label: 'Disable automatic slideshows' },
  { key: 'hideCursor', label: 'Disable custom cursor' },
]

function textLabel(scale: TextScale) {
  if (scale === 0) return 'Default text size'
  if (scale < 0) return 'Smaller text'
  return `Larger text, level ${scale}`
}

export function AccessibilityWidget() {
  const [open, setOpen] = useState(false)
  const [prefs, setPrefs] = useState<A11yPrefs>(() => loadA11yPrefs())
  const panelId = useId()
  const titleId = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const restoreRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    applyA11yPrefs(prefs)
    saveA11yPrefs(prefs)
  }, [prefs])

  useEffect(() => {
    const sync = () => setPrefs(loadA11yPrefs())
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  useEffect(() => {
    if (!open) return
    restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : buttonRef.current
    setInert(
      [document.querySelector('.site-shell'), document.querySelector('.statement'), document.querySelector('.skip-link')],
      true,
    )
    const first = panelRef.current?.querySelector<HTMLElement>('button, a')
    first?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        return
      }
      if (panelRef.current) trapTabKey(panelRef.current, event)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      setInert(
        [document.querySelector('.site-shell'), document.querySelector('.statement'), document.querySelector('.skip-link')],
        false,
      )
      if (document.documentElement.classList.contains('is-loading')) {
        setInert([document.querySelector('.site-shell')], true)
      }
      restoreRef.current?.focus()
    }
  }, [open])

  const update = (next: A11yPrefs) => setPrefs(next)

  const changeScale = (delta: number) => {
    const scale = Math.min(3, Math.max(-1, prefs.textScale + delta)) as TextScale
    update({ ...prefs, textScale: scale })
  }

  return (
    <div className="a11y-widget">
      <button
        ref={buttonRef}
        type="button"
        className="a11y-widget__toggle"
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="visually-hidden">{open ? 'Close accessibility options' : 'Open accessibility options'}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <circle cx="12" cy="4.2" r="2.1" fill="currentColor" />
          <path
            fill="currentColor"
            d="M12 7.1c-2.7 0-5.4.4-7.3 1.1a1 1 0 1 0 .7 1.9c1.3-.5 3.1-.8 4.6-.9v3.1l-2.3 6.3a1 1 0 0 0 1.9.7L12 14.2l2.4 5.1a1 1 0 0 0 1.9-.7L14 12.3V9.2c1.5.1 3.3.4 4.6.9a1 1 0 1 0 .7-1.9C17.4 7.5 14.7 7.1 12 7.1Z"
          />
        </svg>
      </button>

      {open && (
        <div
          ref={panelRef}
          className="a11y-widget__panel"
          id={panelId}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          <div className="a11y-widget__head">
            <h2 id={titleId}>Accessibility</h2>
            <button type="button" className="a11y-widget__close" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>

          <div className="a11y-widget__body">
            <div className="a11y-widget__size" role="group" aria-label="Text size">
              <button type="button" onClick={() => changeScale(-1)} disabled={prefs.textScale === -1}>
                Decrease text size
              </button>
              <p aria-live="polite">{textLabel(prefs.textScale)}. Browser zoom also enlarges the page.</p>
              <button type="button" onClick={() => changeScale(1)} disabled={prefs.textScale === 3}>
                Increase text size
              </button>
            </div>

            <ul className="a11y-widget__list">
              {TOGGLES.map((item) => (
                <li key={item.key}>
                  <button
                    type="button"
                    aria-pressed={prefs[item.key]}
                    onClick={() => update({ ...prefs, [item.key]: !prefs[item.key] })}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="a11y-widget__foot">
            <button
              type="button"
              className="a11y-widget__reset"
              onClick={() => {
                update({ ...DEFAULT_A11Y })
                window.dispatchEvent(new Event(A11Y_EVENT))
              }}
            >
              Reset all accessibility settings
            </button>
            <a href={STATEMENT_PATH}>Accessibility statement</a>
          </div>
        </div>
      )}
    </div>
  )
}
