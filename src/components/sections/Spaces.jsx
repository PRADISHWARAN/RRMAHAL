import { useEffect, useRef } from 'react'
import { useT } from '../../lib/i18n.js'
import { site } from '../../site.config.js'
import { Icon } from '../Controls.jsx'
import { rig, useStore } from '../../lib/store.js'

/**
 * 4 · The spaces. A tall section with a sticky frame: vertical scroll
 * drives the WebGL film strip sideways. Captions are real DOM text the
 * 3D loop positions under each photo plane every frame.
 */
export default function Spaces() {
  const t = useT()
  const c = site.copy.spaces
  const simple = useStore((s) => s.simple)
  const ready = useStore((s) => s.galleryReady)
  const caps = useRef([])
  const counter = useRef()
  const open = (i) => useStore.setState({ photoIndex: i })

  useEffect(() => {
    rig.captions = caps.current
    rig.counterEl = counter.current
  }, [])

  if (simple) {
    return (
      <section id="spaces" className="sec static-gallery" data-j="5">
        <h2 className="h2">{t(c.title)}</h2>
        <div className="photo-grid">
          {site.photos.map((p, i) => (
            <button key={p.src} type="button" onClick={() => open(i)}>
              <img src={p.src} alt="" loading="lazy" />
              {t(p.title)}
            </button>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section id="spaces" className="sec sec-spaces" data-j="5" style={{ height: `${110 + site.photos.length * 34}vh` }}>
      <div className="frame frame-sticky">
        <h2 className="h2 spaces-title">{t(c.title)}</h2>
        <p className="spaces-count" ref={counter} aria-hidden="true">01 / {String(site.photos.length).padStart(2, '0')}</p>
        <div className="captions">
          {site.photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              className="caption"
              disabled={!ready}
              tabIndex={-1}
              ref={(el) => { caps.current[i] = el }}
              onClick={() => open(i)}
              aria-label={`${t(p.title)}. ${t(p.note)}`}
            >
              <span className="caption-title">{t(p.title)}</span>
              <span className="caption-note">{t(p.note)}</span>
            </button>
          ))}
        </div>
        <button className="hint spaces-hint" disabled={!ready} type="button" onClick={() => open(rig.nearestPhoto)}>
          {t(c.hint)} <Icon name="arrow" />
        </button>
      </div>
    </section>
  )
}
