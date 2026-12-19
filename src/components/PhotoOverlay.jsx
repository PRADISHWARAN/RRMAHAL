import { useEffect, useRef } from 'react'
import { useStore } from '../lib/store.js'
import { useT } from '../lib/i18n.js'
import { site } from '../site.config.js'
import { lockScroll, unlockScroll } from '../lib/scroll.js'

/**
 * Controls for a photo opened from the film strip. The image itself is the
 * WebGL plane underneath; this layer only carries text and buttons.
 */
export default function PhotoOverlay() {
  const t = useT()
  const simple = useStore((s) => s.simple)
  const index = useStore((s) => s.photoIndex)
  const c = site.copy.spaces
  const n = site.photos.length
  const open = index >= 0
  const start = useRef(null)
  const swipe = (e) => {
    const from = start.current
    start.current = null
    if (!from || e.changedTouches.length !== 1) return
    const dx = e.changedTouches[0].clientX - from.clientX
    const dy = e.changedTouches[0].clientY - from.clientY
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      useStore.setState({ photoIndex: (index + (dx < 0 ? 1 : -1) + n) % n })
    }
  }

  useEffect(() => {
    if (!open) return
    lockScroll()
    const onKey = (e) => {
      if (e.key === 'Escape') useStore.setState({ photoIndex: -1 })
      if (e.key === 'ArrowRight') useStore.setState((s) => ({ photoIndex: (s.photoIndex + 1) % n }))
      if (e.key === 'ArrowLeft') useStore.setState((s) => ({ photoIndex: (s.photoIndex - 1 + n) % n }))
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      unlockScroll()
    }
  }, [open, n])

  const p = open ? site.photos[index] : null
  return (
    <div
      className={`photo-ui ${open ? 'is-open' : ''}`}
      aria-hidden={!open}
      role="dialog"
      aria-modal="true"
      aria-label={p ? t(p.title) : undefined}
      onTouchStart={(e) => { start.current = e.touches.length === 1 ? e.touches[0] : null }}
      onTouchEnd={swipe}
    >
      {p && (
        <>
          {simple && <img className="static-photo" src={p.src} alt={t(p.title)} />}
          <div className="photo-text" aria-live="polite">
            <p className="photo-index">
              {String(index + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
            </p>
            <h3 className="photo-title">{t(p.title)}</h3>
            <p className="photo-note">{t(p.note)}</p>
            <p className="photo-placeholder">{t(c.placeholder)}</p>
          </div>
          <div className="photo-nav">
            <button type="button" onClick={() => useStore.setState({ photoIndex: (index - 1 + n) % n })} aria-label={t(c.prev)} data-magnetic>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <button type="button" onClick={() => useStore.setState({ photoIndex: (index + 1) % n })} aria-label={t(c.next)} data-magnetic>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
          <button type="button" className="photo-close" onClick={() => useStore.setState({ photoIndex: -1 })} data-magnetic autoFocus>
            {t(c.close)}
          </button>
        </>
      )}
    </div>
  )
}
