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
        entries.forEach((e) => seen.set(e.target, e.isIntersecting))
        setAside([...seen.values()].some(Boolean))
      },
      { threshold: 0 }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <a
      className={`wa-float ${busy || !loaded || aside ? 'is-hidden' : ''}`}
      inert={busy || !loaded || aside}
      href={waLink(t(c.message))}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track('Contact', { method: 'whatsapp', location: 'float' })}
      data-magnetic
      aria-label={`${t(c.label)}: ${t(site.hall.name)}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 21l1.5-5A9.5 9.5 0 1 1 8 19.5Z" />
        <path className="fill" d="M8.5 6.7c-.6 0-1.7 1.2-1.7 2.6 0 3.3 4.8 8 8.3 8 .9 0 2.6-.9 2.6-2.2 0-.5-2.6-1.8-2.9-1.8-.4 0-1.1 1.3-1.5 1.3-.8 0-3.6-2.3-3.6-3.3 0-.4 1.1-1 1.1-1.5 0-.3-1.1-3-1.5-3.1Z" />
      </svg>
      <span>{t(c.label)}</span>
    </a>
  )
}
