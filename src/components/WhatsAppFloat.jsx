import { useEffect, useState } from 'react'
import { useStore } from '../lib/store.js'
import { useT } from '../lib/i18n.js'
import { site } from '../site.config.js'
import { track, waLink } from '../lib/marketing.js'

/**
 * Always-there WhatsApp link (most visitors arrive from Instagram ads on
 * a phone). Hidden while the tour, a photo or the enquiry form is open.
 */
export default function WhatsAppFloat() {
  const t = useT()
  const busy = useStore((s) => s.tourOpen || s.tourWanted || s.formOpen || s.photoIndex >= 0)
  const loaded = useStore((s) => s.loaded)
  const c = site.copy.whatsappFloat
  const [aside, setAside] = useState(false)

  // the calendar (enquiry form) and the farewell already carry WhatsApp
  useEffect(() => {
    const els = ['#calendar', '#farewell'].map((s) => document.querySelector(s)).filter(Boolean)
    const seen = new Map()
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target, e.isIntersecting && e.intersectionRatio > 0.12))
        setAside([...seen.values()].some(Boolean))
      },
      { threshold: [0, 0.12, 0.3] }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <a
      className={`wa-float ${busy || !loaded || aside ? 'is-hidden' : ''}`}
      href={waLink(t(c.message))}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track('Contact', { method: 'whatsapp', location: 'float' })}
      data-magnetic
      aria-label={`${t(c.label)}: ${t(site.hall.name)}`}
    >
      {/* a plain chat bubble — the label names the app */}
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3.5v-3.5H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5z" />
        <circle cx="8.5" cy="11" r="0.9" className="fill" />
        <circle cx="12" cy="11" r="0.9" className="fill" />
        <circle cx="15.5" cy="11" r="0.9" className="fill" />
      </svg>
      <span>{t(c.label)}</span>
    </a>
  )
}
