import type { Material } from '../lib/content'
import { Photo } from './Photo'

export function MaterialsFallback({
  materials,
  active,
  onSelect,
}: {
  materials: Material[]
  active: number
  onSelect: (i: number) => void
}) {
  return (
    <div
      className="mat-static"
      style={{
        ['--c' as string]: (materials.length - 1) / 2 - active,
        ['--n' as string]: materials.length,
      }}
    >
      {materials.map((m, i) => {
        const d = i - active
        return (
          <button
            key={m.id}
            className={`mat-static__slab ${d === 0 ? 'is-active' : ''}`}
            style={{ ['--d' as string]: d, ['--ad' as string]: Math.abs(d), zIndex: 10 - Math.abs(d) }}
            onClick={() => onSelect(i)}
            aria-label={m.name}
            aria-pressed={d === 0}
            tabIndex={0}
          >
            <Photo src={m.img} alt="" sizes="(max-width: 900px) 50vw, 240px" loading="lazy" />
          </button>
        )
      })}
    </div>
  )
}
