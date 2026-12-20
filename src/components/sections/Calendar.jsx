import { useState } from 'react'
import { useStore } from '../../lib/store.js'
import { useT, useLang } from '../../lib/i18n.js'
import { track, telLink } from '../../lib/marketing.js'
import { Icon } from '../Controls.jsx'
import { site } from '../../site.config.js'
import { MONTHS, MONTHS_SHORT, WEEKDAYS, iso, tamilSpan, parseIso } from '../../lib/tamilCalendar.js'
import { dayDetails, weddingTimes } from '../../lib/tamilDates.js'
import { demo } from '../../lib/calendarApi.js'

const weddingDates = [...Object.keys(weddingTimes), ...site.booking.muhurtham].sort()

export default function Calendar({ calendar }) {
  const t = useT()
  const lang = useLang()
  const openForm = useStore((s) => s.openForm)
  const c = site.copy.calendar

  const { today: todayKey, months, booked, status } = calendar
  const [showEvents, setShowEvents] = useState(false)
  const [mi, setMi] = useState(() => {
    const requested = new URLSearchParams(location.search).get('month')
    const requestedIndex = months.findIndex(({ y, m }) => iso(y, m, 1).slice(0, 7) === requested)
    return Math.max(0, requestedIndex)
  })

  const { y, m } = months[mi]
  const first = new Date(y, m, 1).getDay()
  const days = new Date(y, m + 1, 0).getDate()
  const span = tamilSpan(y, m)
  const monthName = MONTHS[lang === 'ta' ? 'ta' : 'en'][m]

  const cells = []
  for (let i = 0; i < first; i++) cells.push(null)
  for (let d = 1; d <= days; d++) {
    const k = iso(y, m, d)
    const past = k < todayKey
    const isB = booked.has(k)
    cells.push({ d, k, past, isB, ...(!past && dayDetails(k, lang)) })
  }

  const weddings = cells.filter(cell => cell?.isM)
  const events = cells.filter(cell => cell?.event)
  const viewingEvents = !weddings.length || (showEvents && events.length > 0)
  const highlights = viewingEvents ? events : weddings
  const next = !weddings.length && weddingDates.find(date => date > iso(y, m, days))
  const nextMonth = next ? months.findIndex(month => iso(month.y, month.m, 1).slice(0, 7) === next.slice(0, 7)) : -1

  const label = (cell) => {
    const parts = [`${cell.d} ${monthName} ${y}`]
    if (cell.summary) parts.push(cell.summary)
    if (!cell.past) parts.push(cell.isB ? t(c.legend.booked) : t(c.legend.open))
    return parts.join(', ')
  }

  return (
    <section id="calendar" className="sec sec-calendar" data-j="8">
      <div className="cal-wrap">
        <div className="cal-intro">
          <h2 className="h2">{t(c.title)}</h2>
          <p className="lede">{t(booked.size ? c.bookedBody : c.body)}</p>
          {demo && <p className="cal-notice">Local preview · {t(c.preview)}</p>}
          <div role="status">
            {status === 'loading' && <p className="cal-notice">{t(c.loading)}</p>}
            {status === 'error' && <p className="cal-notice">{t(c.offline)}</p>}
          </div>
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
                  disabled={cell.past}
                  title={!cell.past && (cell.summary || cell.isB) ? label(cell) : undefined}
                  aria-label={cell.k === todayKey ? t(c.today) + ', ' + label(cell) : label(cell)}
                  aria-current={cell.k === todayKey ? 'date' : undefined}
                  onClick={() => openForm(cell.k)}
                >
                  <span className="day-num">{cell.d}</span>
                  {cell.isB && !cell.past && <span className="day-lock" aria-hidden="true" />}
                  {(cell.isM || cell.event) && (
                    <span className="day-marks" aria-hidden="true">
                      {cell.isM && <span className="day-mark" />}
                      {cell.event && <span className="event-mark" />}
                    </span>
                  )}
                </button>
              ) : (
                <span key={`b${i}`} className="day-blank" aria-hidden="true" />
              )
            )}
          </div>
          <ul className="legend">
            {!!weddings.length && <li><span className="day-mark" aria-hidden="true" />{t(c.legend.muhurtham)}</li>}
            {!!events.length && <li><span className="event-mark" aria-hidden="true" />{t(c.important)}</li>}
            {cells.some(cell => cell?.isB && !cell.past) && <li><span className="lg lg-b" aria-hidden="true">24</span>{t(c.legend.booked)}</li>}
          </ul>
        </div>
        <div className="cal-details">
          {nextMonth >= 0 && (
            <button type="button" className="cal-jump" onClick={() => { setShowEvents(false); setMi(nextMonth) }}>
              <span className="day-mark" aria-hidden="true" />
              {t(c.nextDate)} · {parseIso(next).getDate()} {MONTHS_SHORT[lang][months[nextMonth].m]}
              <span aria-hidden="true">→</span>
            </button>
          )}
          {highlights.length > 0 && (
            <div className="date-guide" role="group" aria-labelledby="cal-month">
              {weddings.length && events.length ? (
                <div className="guide-filters">
                  <button type="button" aria-pressed={!viewingEvents} onClick={() => setShowEvents(false)}>{t(c.times)}</button>
                  <button type="button" aria-pressed={viewingEvents} onClick={() => setShowEvents(true)}>{t(c.important)}</button>
                </div>
              ) : <h4>{t(viewingEvents ? c.important : c.times)}</h4>}
              <div className="guide-list" aria-live="polite">
                {highlights.map(cell => (
                  <button key={cell.k} className="guide-day" type="button" aria-label={label(cell)} onClick={() => openForm(cell.k)}>
                    <span className="guide-date">{cell.d} {MONTHS_SHORT[lang][m]}</span>
                    <span>
                      {viewingEvents ? cell.event : cell.timing}
                      {cell.isB && <span className="guide-booked">{t(c.legend.booked)}</span>}
                    </span>
                    <span aria-hidden="true">›</span>
                  </button>
                ))}
              </div>
              {!viewingEvents && <p className="guide-note">{t(c.guidance)}</p>}
            </div>
          )}
          <p className="cal-contact">
            {t(c.unsure)}
            <a href={telLink()} onClick={() => track('Contact', { method: 'call', location: 'calendar' })}>
              <Icon name="phone" />{t(c.contact)}
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}
