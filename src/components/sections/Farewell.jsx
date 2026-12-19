import { useEffect, useRef, useState } from 'react'
import { useT, useLang, fill } from '../../lib/i18n.js'
import { site } from '../../site.config.js'
import { track, waLink, telLink } from '../../lib/marketing.js'
import { Icon, SectionLink } from '../Controls.jsx'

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
      <div className="frame">
        <h2 className="display-2 farewell-title">{t(c.title)}</h2>

        <div className="farewell-info">
          <div className="fw-block">
            <address>
              {(a.lines[lang] || a.lines.en).map((l) => (
                <span key={l}>
                  {l}
                  <br />
                </span>
              ))}
            </address>
            {a.hours && <p className="fw-small">{t(a.hours)}</p>}
            {site.rating && <a className="fw-small rating" href={a.mapsUrl} target="_blank" rel="noopener noreferrer">
              <span aria-hidden="true">★</span> {fill(t(c.rating), site.rating)}
            </a>}
          </div>
          <div className="fw-links">
            <a href={telLink()} onClick={() => track('Contact', { method: 'call', location: 'farewell' })} data-magnetic>
              <Icon name="phone" /><span>{site.contact.phoneDisplay}</span>
            </a>
            <a
              href={waLink(t(site.copy.whatsappFloat.message))}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('Contact', { method: 'whatsapp', location: 'farewell' })}
              data-magnetic
            >
              {t(c.whatsapp)} <Icon name="arrow" />
            </a>
            <a href={a.directionsUrl} target="_blank" rel="noopener noreferrer" data-magnetic>
              <Icon name="map" />{t(c.directions)}
            </a>
          </div>

          <a className="fw-map" href={a.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label={t(c.openMap)}>
            {mapOn && <iframe title={t(c.openMap)} src={a.embedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" tabIndex={-1} />}
            <span className="fw-map-tint" aria-hidden="true" />
            <span className="fw-map-pin" aria-hidden="true" />
            <span className="fw-map-label">{t(c.openMap)} <Icon name="arrow" /></span>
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
          <SectionLink className="to-top" to="arrival">{t(c.top)} <Icon name="down" /></SectionLink>
        </footer>
      </div>
    </section>
  )
}
