import { useT } from '../../lib/i18n.js'
import { site } from '../../site.config.js'

/**
 * 3 · The mandapam. Capacity and facilities float in the 3D hall; the DOM
 * keeps a quiet, readable copy of the same facts for screen readers and SEO.
 */
export default function MandapamSection() {
  const t = useT()
  const c = site.copy.mandapam
  return (
    <section id="mandapam" className="sec sec-mandapam" data-j="3">
      <div className="frame">
        <div className="col col-low">
          <h2 className="display-2">{t(c.title)}</h2>
          <p className="lede">{t(c.body)}</p>
        </div>
        <ul className="sr-only">
          {site.facts.map((f) => (
            <li key={f.value}>
              {f.value} {t(f.label)}
            </li>
          ))}
          {site.facilities.map((f) => (
            <li key={f.en}>{t(f)}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
