import { useStore } from '../../lib/store.js'
import { useT } from '../../lib/i18n.js'
import { site } from '../../site.config.js'

/**
 * 1 · Night arrival. The lamps light along the path and the kolam; the
 * hall's name is lit with them, left to right, in gold.
 * The 3D gopuram owns the centre; the type sits low and to the left.
 */
const split = (s) => {
  const i = s.lastIndexOf(' ')
  return i > 0 ? [s.slice(0, i), s.slice(i + 1)] : [s, '']
}

export default function Arrival() {
  const t = useT()
  const loaded = useStore((s) => s.loaded)
  const c = site.copy.arrival
  const [a, b] = split(t(site.hall.name))

  return (
    <section id="arrival" className="sec sec-arrival" data-j="0">
      <div className="frame">
        <p className="kicker">{t(c.kicker)}</p>
        <h1 className={`hall-name ${loaded ? 'is-lit' : ''}`}>
          <span className="hn hn-a">{a}</span>
          <span className="hn hn-b">{b}</span>
        </h1>
        <p className={`tagline ${loaded ? 'is-lit' : ''}`}>{t(c.tagline)}</p>
        <p className={`cue ${loaded ? 'is-lit' : ''}`}>
          <span className="cue-line" aria-hidden="true" />
          {t(c.cue)}
        </p>
      </div>
    </section>
  )
}
