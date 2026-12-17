import { useMemo } from 'react'
import { kolamSvgData } from '../lib/kolam.js'

/**
 * A kolam as SVG. `progress` (0..1) draws it:
 *   mode "strokes" — dots first, then one stroke after another
 *   mode "line"    — dots, then the whole (single) line at once
 * Every path uses pathLength=1 so dash maths stays simple.
 */
export default function KolamSVG({ name = 'mark', progress = 1, mode = 'strokes', className = '', dots = true, title }) {
  const k = useMemo(() => kolamSvgData(name, 10, 6), [name])
  const dotsP = Math.min(1, progress / 0.16)
  const lineP = Math.max(0, (progress - 0.12) / 0.88)
  const n = k.paths.length

  return (
    <svg className={`kolam ${className}`} viewBox={`0 0 ${k.size} ${k.size}`} role={title ? 'img' : 'presentation'} aria-label={title} aria-hidden={title ? undefined : true}>
      {k.paths.map((d, i) => {
        let p
        if (mode === 'strokes') p = Math.min(1, Math.max(0, lineP * n - i))
        else p = lineP
        return <path key={i} d={d} pathLength="1" className="kolam-line" style={{ strokeDasharray: 1, strokeDashoffset: 1 - p }} />
      })}
      {dots &&
        k.dots.map(([x, y], i) => {
          const appear = Math.min(1, Math.max(0, dotsP * k.dots.length - i))
          return <circle key={i} cx={x} cy={y} r={1.6} className="kolam-dot" style={{ opacity: appear, transform: `scale(${0.4 + 0.6 * appear})`, transformOrigin: `${x}px ${y}px` }} />
        })}
    </svg>
  )
}
