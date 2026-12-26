import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { gsap, useGSAP } from '../lib/gsap'
import { getLenis } from '../lib/smooth'
import { A11Y_EVENT, prefersReducedMotion, setInert, slideshowsPaused, trapTabKey } from '../lib/a11y'
import { EXHIBIT_ROOMS, type ExhibitImage, type ExhibitRoom } from '../lib/exhibition'
import { GALLERY_OPEN_EVENT } from '../lib/content'
import { Photo } from './Photo'

export function ExpandingGallery() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState<string | null>(null)
  const [open, setOpen] = useState<ExhibitRoom | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  const touch = () => window.matchMedia('(hover: none), (pointer: coarse), (max-width: 760px)').matches

  useGSAP(
    () => {
      const reduced = prefersReducedMotion()
      gsap.from(root.current?.querySelectorAll('.expand__panel') ?? [], {
        opacity: 0,
        y: reduced ? 0 : 28,
        duration: reduced ? 0.01 : 1,
        stagger: 0.06,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 78%' },
      })
    },
    { scope: root },
  )

  const choose = (room: ExhibitRoom, fromKeyboard = false) => {
    if (!fromKeyboard && touch() && active !== room.id) {
      setActive(room.id)
      return
    }
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setOpen(room)
  }

  useEffect(() => {
    const onOpen = (event: Event) => {
      const id = (event as CustomEvent<string>).detail
      const room = EXHIBIT_ROOMS.find((item) => item.id === id)
      if (!room) return
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      setOpen(room)
    }
    window.addEventListener(GALLERY_OPEN_EVENT, onOpen)
    return () => window.removeEventListener(GALLERY_OPEN_EVENT, onOpen)
  }, [])

  return (
    <section id="expanding" className="expand" ref={root} data-theme="light" aria-label="Expanding room gallery">
      <header className="expand__head">
        <h2 className="expand__title">Rooms, opened.</h2>
      </header>
      <div className="expand__row" onMouseLeave={() => setActive(null)}>
        {EXHIBIT_ROOMS.map((room) => (
          <button
            key={room.id}
            className={`expand__panel${active === room.id ? ' is-active' : ''}`}
            data-cursor="Open"
            aria-label={`Open ${room.label} gallery`}
            onMouseEnter={() => setActive(room.id)}
            onFocus={() => setActive(room.id)}
            onClick={(event) => choose(room, event.detail === 0)}
          >
            <Photo src={room.cover} alt="" sizes="(max-width: 760px) 70vw, 18vw" loading="lazy" decoding="async" />
            <span className="expand__shade" />
            <span className="expand__name">{room.label}</span>
          </button>
        ))}
      </div>
      {open &&
        createPortal(
          <RoomGallery
            room={open}
            onClose={() => {
              setOpen(null)
              requestAnimationFrame(() => opener.current?.focus())
            }}
          />,
          document.body,
        )}
    </section>
  )
}

const SLIDE_MS = 5000

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function RoomGallery({ room, onClose }: { room: ExhibitRoom; onClose: () => void }) {
  const reduced = useRef(prefersReducedMotion())
  const dialogRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [outgoing, setOutgoing] = useState<number | null>(null)
  const [playing, setPlaying] = useState(!slideshowsPaused())
  const [progress, setProgress] = useState(0)
  const startX = useRef(0)
  const moved = useRef(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const frame = useRef(0)
  const started = useRef(0)
  const elapsed = useRef(0)
  const indexRef = useRef(0)
  const playingRef = useRef(playing)
  const image = room.images[index]
  const previous = outgoing === null ? null : room.images[outgoing]

  indexRef.current = index
  playingRef.current = playing

  const show = (next: number) => {
    const target = (next + room.images.length) % room.images.length
    if (target === indexRef.current) return
    setOutgoing(indexRef.current)
    setIndex(target)
    elapsed.current = 0
    started.current = performance.now()
    setProgress(0)
  }

  const step = (dir: number) => show(indexRef.current + dir)

  useEffect(() => {
    const lenis = getLenis()
    lenis?.stop()
    document.documentElement.classList.add('is-lightbox')
    setInert(
      [
        document.querySelector('.site-shell'),
        document.querySelector('.a11y-widget'),
        document.querySelector('.skip-link'),
      ],
      true,
    )
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault()
        setPlaying((on) => !on)
      }
      if (dialogRef.current) trapTabKey(dialogRef.current, e)
    }
    window.addEventListener('keydown', onKey)
    const syncMotion = () => {
      reduced.current = prefersReducedMotion()
      if (slideshowsPaused()) setPlaying(false)
    }
    window.addEventListener(A11Y_EVENT, syncMotion)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(A11Y_EVENT, syncMotion)
      document.documentElement.classList.remove('is-lightbox')
      setInert(
        [
          document.querySelector('.site-shell'),
          document.querySelector('.a11y-widget'),
          document.querySelector('.skip-link'),
        ],
        false,
      )
      lenis?.start()
      cancelAnimationFrame(frame.current)
    }
  }, [onClose, room.images.length])

  useEffect(() => {
    const next = room.images[(index + 1) % room.images.length]
    const preload = new Image()
    preload.src = next.src
  }, [index, room.images])

  useEffect(() => {
    if (outgoing === null) return
    const fade = window.setTimeout(() => setOutgoing(null), reduced.current ? 0 : 520)
    return () => window.clearTimeout(fade)
  }, [outgoing, index])

  useEffect(() => {
    cancelAnimationFrame(frame.current)
    if (!playing || slideshowsPaused()) {
      if (!playing) setProgress(elapsed.current / SLIDE_MS)
      return
    }
    started.current = performance.now() - elapsed.current
    const tick = (now: number) => {
      const spent = now - started.current
      elapsed.current = spent
      setProgress(Math.min(spent / SLIDE_MS, 1))
      if (spent >= SLIDE_MS) {
        show(indexRef.current + 1)
        return
      }
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame.current)
  }, [playing, index])

  return (
    <div
      ref={dialogRef}
      className="expand-view"
      role="dialog"
      aria-modal="true"
      aria-label={`${room.label} gallery`}
      onPointerDown={(e) => {
        startX.current = e.clientX
        moved.current = false
      }}
      onPointerUp={(e) => {
        const dx = e.clientX - startX.current
        if (Math.abs(dx) > 50) {
          moved.current = true
          step(dx < 0 ? 1 : -1)
        }
      }}
    >
      <div className="expand-view__progress" aria-hidden="true">
        <i style={{ transform: `scaleX(${reduced.current ? 0 : progress})` }} />
      </div>
      <div className="expand-view__bar">
        <p>{room.label}</p>
        <div className="expand-view__meta">
          <span className="expand-view__count">
            {pad(index + 1)} / {pad(room.images.length)}
          </span>
          <button
            type="button"
            onClick={() => setPlaying((on) => !on)}
            aria-pressed={!playing}
            aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
          >
            {playing ? 'Pause' : 'Play'}
          </button>
          <button ref={closeRef} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
      <figure
        className="expand-view__figure"
        onClick={() => {
          if (!moved.current) setPlaying(false)
        }}
      >
        {previous && (
          <Photo className="is-leaving" src={previous.src} alt="" aria-hidden="true" sizes="100vw" />
        )}
        <Photo
          key={image.id}
          className={`is-current${reduced.current ? '' : ' is-ken'}`}
          src={image.src}
          alt={image.alt}
          sizes="100vw"
        />
      </figure>
      <div className="expand-view__thumbs">
        {room.images.map((item: ExhibitImage, i) => (
          <button
            key={item.id}
            className={i === index ? 'is-active' : ''}
            aria-label={item.alt}
            aria-current={i === index ? 'true' : undefined}
            onClick={() => show(i)}
          >
            <Photo src={item.src} alt="" sizes="72px" loading="lazy" />
          </button>
        ))}
      </div>
      <button className="expand-view__nav expand-view__nav--prev" onClick={() => step(-1)} aria-label="Previous photograph">
        ←
      </button>
      <button className="expand-view__nav expand-view__nav--next" onClick={() => step(1)} aria-label="Next photograph">
        →
      </button>
    </div>
  )
}
