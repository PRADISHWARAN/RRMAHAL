import { useEffect, useRef, useState } from 'react'
import { useT, useLang, fill } from '../../lib/i18n.js'
import { site } from '../../site.config.js'
import { track, waLink, telLink } from '../../lib/marketing.js'
import { scrollToTarget } from '../../lib/scroll.js'

/**
 * 7 · Farewell. The camera backs out of the hall to a wide shot of the
 * mahal in its serial lights; the practical details sit along the bottom.
 * The map is a keyless Google embed, toned to the palette in CSS, and it
 * opens Google Maps on tap instead of trapping the scroll on phones.
 */
export default function Farewell() {
  const t = useT()
  const lang = useLang()
  const c = site.copy.farewell
  const a = site.address
  const ref = useRef()
  const [mapOn, setMapOn] = useState(false)

  useEffect(() => {
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setMapOn(true), { rootMargin: '60% 0px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  return (
    <section id="farewell" className="sec sec-farewell" data-j="9" ref={ref}>
      <div className="frame frame-sticky">
        <h2 className="display-2 farewell-title">{t(c.title)}</h2>

        <div className="farewell-info">
          <div className="fw-block">
            <p className="label">{t(c.find)}</p>
            <address>
              {t(site.hall.name)}
              <br />
              {(a.lines[lang] || a.lines.en).map((l) => (
                <span key={l}>
                  {l}
                  <br />
                </span>
              ))}
            </address>
            <p className="fw-small">{t(a.landmark)}</p>
            {a.hours && <p className="fw-small">{t(a.hours)}</p>}
            {site.rating && <p className="fw-small">{fill(t(c.rating), site.rating)}</p>}
          </div>

          <div className="fw-block fw-links">
            <a href={telLink()} onClick={() => track('Contact', { method: 'call', location: 'farewell' })} data-magnetic>
              <span className="label">{t(c.call)}</span>
              <span className="fw-big">{site.contact.phoneDisplay}</span>
            </a>
            <a
              href={waLink(t(site.copy.whatsappFloat.message))}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('Contact', { method: 'whatsapp', location: 'farewell' })}
              data-magnetic
            >
              <span className="label">{t(c.whatsapp)}</span>
              <span className="fw-big">{site.contact.phoneDisplay}</span>
            </a>
            <a href={a.directionsUrl} target="_blank" rel="noopener noreferrer" data-magnetic>
              <span className="label">{t(c.directions)}</span>
              <span className="fw-big">{a.plusCode}</span>
            </a>
          </div>

          <a className="fw-map" href={a.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label={t(c.openMap)}>
            {mapOn && <iframe title={t(c.openMap)} src={a.embedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" tabIndex={-1} />}
            <span className="fw-map-tint" aria-hidden="true" />
            <span className="fw-map-pin" aria-hidden="true" />
            <span className="fw-map-label">{t(c.openMap)}</span>
          </a>
        </div>

        <footer className="foot">
          <span>
            © {new Date().getFullYear()} {t(site.hall.name)}
          </span>
          {site.credit && (
            <a href={site.credit.url} target="_blank" rel="noopener noreferrer">
              {site.credit.label}
            </a>
          )}
          <button type="button" className="to-top" onClick={() => scrollToTarget(0, { duration: 3.2 })}>
            {t(c.top)}
          </button>
        </footer>
      </div>
    </section>
  )
}
