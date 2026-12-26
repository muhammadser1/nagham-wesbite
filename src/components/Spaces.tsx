import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { openGallery, ROOMS } from '../lib/content'
import { Photo } from './Photo'

export function Spaces() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)

      gsap.from(q('.spaces__title .home__line > span'), {
        yPercent: 115,
        duration: 1.15,
        stagger: 0.08,
        ease: 'expo.out',
        scrollTrigger: { trigger: q('.spaces__head'), start: 'top 78%' },
      })
      gsap.from(q('.spaces__intro > *'), {
        opacity: 0,
        y: 16,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: q('.spaces__head'), start: 'top 70%' },
      })

      q('.room-card').forEach((card) => {
        gsap.fromTo(
          card.querySelector('.room-card__media'),
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.15,
            ease: 'expo.inOut',
            scrollTrigger: { trigger: card, start: 'top 88%' },
          },
        )
        gsap.from(card.querySelectorAll('.room-card__body > *'), {
          opacity: 0,
          y: 14,
          duration: 0.85,
          stagger: 0.06,
          delay: 0.28,
          ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 88%' },
        })
      })
    },
    { scope: root },
  )

  return (
    <section id="spaces" className="spaces" ref={root} data-theme="dark" aria-label="Spaces">
      <header className="spaces__head">
        <span className="eyebrow">(01) — Spaces</span>
        <h2 className="spaces__title">
          <span className="home__line">
            <span>Room by room,</span>
          </span>
          <span className="home__line">
            <span>
              <em>quietly</em> composed.
            </span>
          </span>
        </h2>
        <div className="spaces__intro">
          <p>
            Living rooms, kitchens, bathing suites, bedrooms and dressing rooms — each one drawn around
            the way you live, the light it receives and the materials it is made of.
          </p>
        </div>
      </header>

      <div className="spaces__grid">
        {ROOMS.map((r, i) => (
          <article key={r.id} className="room-card">
            <button
              type="button"
              className="room-card__hit"
              data-cursor="Open"
              aria-label={`Open ${r.title} gallery`}
              onClick={() => openGallery(r.galleryId)}
            >
              <div className="room-card__media">
                <Photo
                  src={r.img}
                  alt=""
                  sizes="(max-width: 760px) 100vw, (max-width: 900px) 50vw, 33vw"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="room-card__body">
                <span className="room-card__n">{String(i + 1).padStart(2, '0')}</span>
                <h3>{r.title}</h3>
                <p>{r.caption}</p>
                <span className="room-card__note">{r.note}</span>
                <span className="room-card__open">Open gallery</span>
              </div>
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}
