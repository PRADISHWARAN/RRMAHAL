import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../../lib/store.js'
import { useT, useLang } from '../../lib/i18n.js'
import { track, telLink } from '../../lib/marketing.js'
import { Icon } from '../Controls.jsx'
import { site } from '../../site.config.js'
import { MONTHS, WEEKDAYS, iso, parseIso, tamilSpan, quietMonth, todayAtVenue } from '../../lib/tamilCalendar.js'

export default function Calendar() {
  const t = useT()
  const lang = useLang()
  const openForm = useStore((s) => s.openForm)
  const c = site.copy.calendar

  const [todayKey, setTodayKey] = useState(todayAtVenue)
  const today = useMemo(() => parseIso(todayKey), [todayKey])
  useEffect(() => {
    const refresh = () => setTodayKey(todayAtVenue())
    const timer = setInterval(refresh, 60000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  const months = useMemo(() => {
    const out = []
    for (let i = 0; i < site.booking.monthsAhead; i++) {
      const d = new Date(today.getFullYear(), today.getMonth() + i, 1)
      out.push({ y: d.getFullYear(), m: d.getMonth() })
    }
    return out
  }, [today])
  const booked = useMemo(() => new Set(site.booking.booked), [])
  const muh = useMemo(() => new Set(site.booking.muhurtham), [])

  // open on the first month that still has an auspicious, open date
  const [mi, setMi] = useState(() => {
    const idx = months.findIndex(({ y, m }) => {
      const n = new Date(y, m + 1, 0).getDate()
      for (let d = 1; d <= n; d++) {
        const k = iso(y, m, d)
        if (muh.has(k) && !booked.has(k) && new Date(y, m, d) >= today) return true
      }
      return false
    })
    return Math.max(0, idx)
  })

  const { y, m } = months[mi]
  const first = new Date(y, m, 1).getDay()
  const days = new Date(y, m + 1, 0).getDate()
  const span = tamilSpan(y, m)
  const quiet = muh.size ? quietMonth(y, m) : null
  const monthName = MONTHS[lang === 'ta' ? 'ta' : 'en'][m]

  const cells = []
  for (let i = 0; i < first; i++) cells.push(null)
  for (let d = 1; d <= days; d++) {
    const k = iso(y, m, d)
    const past = new Date(y, m, d) < today
    const isB = booked.has(k)
    const isM = !past && muh.has(k)
    cells.push({ d, k, past, isB, isM })
  }

  const label = (cell) => {
    const parts = [`${cell.d} ${monthName} ${y}`]
    if (cell.isM) parts.push(t(c.legend.muhurtham))
    if (!cell.past) parts.push(cell.isB ? t(c.legend.booked) : t(c.legend.open))
    return parts.join(', ')
  }

  return (
    <section id="calendar" className="sec sec-calendar" data-j="8">
      <div className="cal-wrap">
        <div className="cal-intro">
          <h2 className="h2">{t(c.title)}</h2>
          <p className="lede">{t(c.body)}</p>
          {(muh.size > 0 || booked.size > 0) && (
            <ul className="legend">
              {muh.size > 0 && <li><span className="lg lg-m" aria-hidden="true">24</span>{t(c.legend.muhurtham)}</li>}
              {booked.size > 0 && <li><span className="lg lg-b" aria-hidden="true">24</span>{t(c.legend.booked)}</li>}
              <li><span className="lg lg-o" aria-hidden="true">24</span>{t(c.legend.open)}</li>
            </ul>
          )}
        </div>

        <div className="cal" role="group" aria-labelledby="cal-month">
          <div className="cal-head">
            <button type="button" className="cal-nav" onClick={() => setMi((v) => Math.max(0, v - 1))} disabled={mi === 0} aria-label={t(c.prev)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <div className="cal-title">
              <h3 id="cal-month" aria-live="polite">
                {monthName} <span className="cal-year">{y}</span>
              </h3>
              <p className="cal-tamil" lang="ta">{span.map((s) => s.ta).join(' – ')}</p>
            </div>
            <button type="button" className="cal-nav" onClick={() => setMi((v) => Math.min(months.length - 1, v + 1))} disabled={mi === months.length - 1} aria-label={t(c.next)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>

          <div className="cal-grid">
            {(lang === 'ta' ? WEEKDAYS.ta : WEEKDAYS.en).map((w, i) => (
              <span key={w} className={`wd ${i === 0 ? 'wd-sun' : ''}`} aria-hidden="true">{w}</span>
            ))}
            {cells.map((cell, i) =>
              cell ? (
                <button
                  key={cell.k}
                  data-date={cell.k}
                  type="button"
                  className={`day ${cell.past ? 'is-past' : cell.isB ? 'is-booked' : 'is-open'} ${cell.isM ? 'is-muhurtham' : ''}`}
                  disabled={cell.past || cell.isB}
                  aria-label={cell.k === todayKey ? t(c.today) + ', ' + label(cell) : label(cell)}
                  aria-current={cell.k === todayKey ? 'date' : undefined}
                  onClick={() => openForm(cell.k)}
                >
                  <span className="day-num">{cell.d}</span>
                  {cell.isM && <span className="day-mark" aria-hidden="true" />}
                </button>
              ) : (
                <span key={`b${i}`} className="day-blank" aria-hidden="true" />
              )
            )}
          </div>
          {quiet && <p className="cal-quiet">{t(c.quiet[quiet])}</p>}
        </div>
        <p className="cal-contact">
          {t(c.unsure)}
          <a href={telLink()} onClick={() => track('Contact', { method: 'call', location: 'calendar' })}>
            <Icon name="phone" />{t(c.contact)}
          </a>
        </p>
      </div>
    </section>
  )
}
