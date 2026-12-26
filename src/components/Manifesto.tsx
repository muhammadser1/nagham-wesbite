import { useRef } from 'react'
import { gsap, SplitText, useGSAP } from '../lib/gsap'

const PRINCIPLES = [
  { k: 'Rhythm', v: 'Fluted timber, repeated joints, the cadence of a well-proportioned wall.' },
  { k: 'Restraint', v: 'Fewer materials, chosen with intent and allowed to age honestly.' },
  { k: 'Light', v: 'Every room is drawn twice — once for the day, once for the evening.' },
]

export function Manifesto() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)

      const split = new SplitText(q('.manifesto__statement'), { type: 'words', aria: 'none' })
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('a11y-reduce-motion')) {
        gsap.fromTo(
          split.words,
          { y: 10 },
          {
            y: 0,
            stagger: 0.1,
            ease: 'none',
            scrollTrigger: {
              trigger: q('.manifesto__statement'),
              start: 'top 78%',
              end: 'bottom 45%',
              scrub: true,
            },
          },
        )
      }

      gsap.fromTo(
        q('.manifesto__arabic'),
        { yPercent: 30 },
        {
          yPercent: -30,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )

      gsap.from(q('.manifesto__note > *'), {
        opacity: 0,
        y: 24,
        duration: 1.2,
        stagger: 0.12,
        scrollTrigger: { trigger: q('.manifesto__note'), start: 'top 85%' },
      })

      gsap.fromTo(
        q('.manifesto__flutes i'),
        { scaleY: 0 },
        {
          scaleY: 1,
          stagger: { each: 0.02, from: 'center' },
          ease: 'none',
          scrollTrigger: { trigger: q('.manifesto__flutes'), start: 'top 90%', end: 'center 50%', scrub: true },
        },
      )

      gsap.from(q('.principle'), {
        y: 40,
        opacity: 0,
        duration: 1.2,
        stagger: 0.12,
        scrollTrigger: { trigger: q('.manifesto__principles'), start: 'top 85%' },
      })
      gsap.fromTo(
        q('.manifesto__rule'),
        { scaleX: 0 },
        { scaleX: 1, duration: 1.8, ease: 'expo.inOut', scrollTrigger: { trigger: q('.manifesto__rule'), start: 'top 90%' } },
      )

      return () => split.revert()
    },
    { scope: root },
  )

  return (
    <section id="studio" className="manifesto" ref={root} data-theme="light">
      <h2 className="visually-hidden">The Studio</h2>
      <div className="manifesto__head">
        <span className="eyebrow">(02) — The Studio</span>
        <span className="manifesto__phon">
          na·gham <i>/ noun /</i> melody
        </span>
      </div>

      <div className="manifesto__arabic" aria-hidden="true">
        نغم
      </div>

      <p className="manifesto__statement">
        Nagham means <em>melody.</em> We compose homes the same way — rhythm in timber, rest in stone, and light
        that lingers a little <em>longer</em> than expected.
      </p>

      <div className="manifesto__composition">
        <div className="manifesto__flutes" aria-hidden="true">
          {Array.from({ length: 22 }).map((_, i) => (
            <i key={i} />
          ))}
        </div>

        <div className="manifesto__note">
          <p>
            We design complete residences — from the first plan to the last ceramic cup on the shelf. Every
            line is drawn by hand before it is built in stone.
          </p>
          <span className="manifesto__sign">Nagham — Founder & Creative Director</span>
        </div>
      </div>

      <div className="manifesto__rule" />
      <div className="manifesto__principles">
        {PRINCIPLES.map((p, i) => (
          <div className="principle" key={p.k}>
            <span className="principle__n">0{i + 1}</span>
            <h3>{p.k}</h3>
            <p>{p.v}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
