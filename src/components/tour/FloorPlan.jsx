import { site } from '../../site.config.js'
import { pick } from '../../lib/i18n.js'

/**
 * Schematic floor plan for the tour (REPLACE with the real plan when you
 * have it — node positions live in site.config.js → tour.nodes[].plan).
 * Three floors stacked: second (dining), ground, basement (parking).
 * The current room shows a view cone that turns with the visitor's gaze.
 */
const FLOORS = [
  { id: 'second', y: 0, h: 22 },
  { id: 'ground', y: 26, h: 100 },
  { id: 'basement', y: 130, h: 22 },
]

export default function FloorPlan({ current, yaw, lang, onGo }) {
  const nodes = site.tour.nodes
  const floors = site.copy.tour.floors
  const place = (n) => {
    const f = FLOORS.find((x) => x.id === n.plan.floor) || FLOORS[1]
    return [8 + (n.plan.x / 100) * 84, f.y + (n.plan.y / 100) * f.h]
  }
  const cur = nodes.find((n) => n.id === current)
  const [cx, cy] = cur ? place(cur) : [0, 0]
  const deg = (yaw * 180) / Math.PI

  return (
    <svg className="plan" viewBox="0 0 100 154" role="img" aria-label={pick(site.copy.tour.plan, lang)}>
      {/* second floor */}
      <rect x="8" y="2" width="84" height="18" className="plan-room" />
      <text x="10" y="8" className="plan-floor">{pick(floors.second, lang)}</text>
      {/* ground floor */}
      <rect x="8" y="28" width="84" height="96" className="plan-wall" />
      <rect x="10" y="30" width="18" height="20" className="plan-room" />
      <rect x="72" y="30" width="18" height="20" className="plan-room" />
      <rect x="32" y="30" width="36" height="16" className="plan-room plan-stage" />
      <rect x="10" y="52" width="80" height="34" className="plan-room" />
      <rect x="10" y="88" width="20" height="18" className="plan-room" />
      <rect x="32" y="88" width="36" height="18" className="plan-room" />
      <rect x="42" y="108" width="16" height="14" className="plan-room" />
      <text x="10" y="126.5" className="plan-floor">{pick(floors.ground, lang)}</text>
      {/* basement */}
      <rect x="8" y="132" width="84" height="18" className="plan-room" />
      <text x="10" y="138" className="plan-floor">{pick(floors.basement, lang)}</text>

      {cur && (
        <g transform={`translate(${cx} ${cy}) rotate(${deg})`} className="plan-cone">
          <path d="M0 0 L-6 -13 A14 14 0 0 1 6 -13 Z" />
        </g>
      )}
      {nodes.map((n) => {
        const [x, y] = place(n)
        const on = n.id === current
        return (
          <g key={n.id} className={`plan-node ${on ? 'is-on' : ''}`} onClick={() => onGo(n.id)} role="button" tabIndex={-1} aria-label={pick(n.name, lang)}>
            <circle cx={x} cy={y} r={on ? 2.6 : 1.9} />
            {on && <circle cx={x} cy={y} r="5" className="plan-pulse" />}
          </g>
        )
      })}
    </svg>
  )
}
