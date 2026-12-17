import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../lib/store.js'
import { useT, useLang, fill, pick } from '../lib/i18n.js'
import { site } from '../site.config.js'
import { track, openWhatsApp } from '../lib/marketing.js'
import { formatDate, iso } from '../lib/tamilCalendar.js'
import { lockScroll, unlockScroll } from '../lib/scroll.js'
import KolamSVG from './KolamSVG.jsx'

/**
 * The enquiry, on paper. Sending presses the wax seal, opens WhatsApp with
 * a pre-filled message to the owner (inside the tap, so no pop-up blocker
 * interferes) and fires the Pixel "Lead" event. The success state is a
 * kolam completing itself. No payment, no backend.
 */
const digits = (s) => String(s || '').replace(/\D/g, '')
const normalisePhone = (s) => {
  let d = digits(s)
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  return d
}

function sealPath() {
  // an irregular wax blob
  const pts = []
  const n = 48
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const r = 46 + Math.sin(a * 5 + 0.6) * 1.8 + Math.sin(a * 9 + 2.1) * 1.2 + Math.sin(a * 17) * 0.7
    pts.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r])
  }
  return 'M' + pts.map((p) => p.map((v) => v.toFixed(2)).join(' ')).join('L') + 'Z'
}

/** A torn, deckled paper edge as clip-path polygons (left edge / top edge). */
function deckleEdges() {
  const n = 70
  let seed = 7
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const left = []
  const top = []
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * 100
    left.push(`${(r() * 5).toFixed(1)}px ${t.toFixed(2)}%`)
    top.push(`${t.toFixed(2)}% ${(r() * 5).toFixed(1)}px`)
  }
  return {
    '--deckle': `polygon(${left.join(',')}, 100% 100%, 100% 0%)`,
    '--deckle-top': `polygon(${top.join(',')}, 100% 100%, 0% 100%)`,
  }
}

function Seal({ pressed }) {
  const d = useMemo(sealPath, [])
  return (
    <svg viewBox="0 0 100 100" className={`seal-svg ${pressed ? 'is-pressed' : ''}`} aria-hidden="true">
      <defs>
        <radialGradient id="wax" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#a3262a" />
          <stop offset="0.55" stopColor="#6e1214" />
          <stop offset="1" stopColor="#3e0809" />
        </radialGradient>
      </defs>
      <path d={d} fill="url(#wax)" />
      <circle cx="50" cy="50" r="34" fill="none" stroke="#3a0607" strokeWidth="2.2" opacity="0.7" />
      <circle cx="50" cy="50" r="33" fill="none" stroke="#d9a3a0" strokeWidth="0.6" opacity="0.35" />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2
        return <circle key={i} cx={50 + Math.cos(a) * 39} cy={50 + Math.sin(a) * 39} r="1.1" fill="#3a0607" opacity="0.6" />
      })}
      <text x="50" y="59" textAnchor="middle" className="seal-mono">
        {site.hall.monogram}
      </text>
    </svg>
  )
}

export default function EnquiryDrawer() {
  const t = useT()
  const lang = useLang()
  const open = useStore((s) => s.formOpen)
  const formDate = useStore((s) => s.formDate)
  const close = useStore((s) => s.closeForm)
  const c = site.copy.form
  const [values, setValues] = useState({ name: '', phone: '', event: 'wedding', date: '', guests: '' })
  const [errors, setErrors] = useState({})
  const [stage, setStage] = useState('form') // form | pressing | sent
  const [waUrl, setWaUrl] = useState('')
  const [kolamP, setKolamP] = useState(0)
  const first = useRef()
  const panel = useRef()
  const edges = useMemo(deckleEdges, [])

  const todayIso = useMemo(() => {
    const d = new Date()
    return iso(d.getFullYear(), d.getMonth(), d.getDate())
  }, [])

  useEffect(() => {
    if (!open) return
    setValues((v) => ({ ...v, date: formDate || v.date }))
    setStage('form')
    setErrors({})
    lockScroll()
    const id = setTimeout(() => first.current?.focus(), 450)
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(id)
      window.removeEventListener('keydown', onKey)
      unlockScroll()
    }
  }, [open, formDate, close])

  // keep typed values across a hot reload where the host offers it
  useEffect(() => {
    window.claude?.hot?.snapshot?.(() => ({ values }))
  }, [values])
  useEffect(() => {
    const h = window.claude?.hot
    if (h?.ready) h.ready((d) => d?.values && setValues((v) => ({ ...v, ...d.values })))
  }, [])

  // the success kolam draws itself
  useEffect(() => {
    if (stage !== 'sent') return
    let raf
    const t0 = performance.now()
    const tick = () => {
      const p = Math.min(1, (performance.now() - t0) / 2600)
      setKolamP(1 - Math.pow(1 - p, 2.2))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [stage])

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }))
  }

  const validate = () => {
    const e = {}
    if (values.name.trim().length < 2) e.name = t(c.errors.name)
    const ph = normalisePhone(values.phone)
    if (!/^[6-9]\d{9}$/.test(ph)) e.phone = t(c.errors.phone)
    if (!values.date) e.date = t(c.errors.date)
    const g = parseInt(digits(values.guests), 10)
    if (!g || g < 5) e.guests = t(c.errors.guests)
    return e
  }

  const submit = (ev) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) {
      const firstBad = panel.current?.querySelector('[aria-invalid="true"]')
      firstBad?.focus()
      return
    }
    const evt = c.events.find((x) => x.id === values.event)
    const isM = site.booking.muhurtham.includes(values.date)
    const dateTxt = formatDate(values.date, lang) + (isM ? ` (${t(c.muhurthamTag)})` : '')
    const message = fill(t(c.message), {
      hall: t(site.hall.name),
      name: values.name.trim(),
      phone: normalisePhone(values.phone),
      event: pick(evt, lang),
      date: dateTxt,
      guests: digits(values.guests),
    })
    track('Lead', { content_name: 'Enquiry', content_category: values.event, value: 0, currency: 'INR' })
    const url = openWhatsApp(message) // inside the tap: allowed by pop-up blockers
    setWaUrl(url)
    setStage('pressing')
    setTimeout(() => setStage('sent'), 650)
  }

  const reset = () => {
    setStage('form')
    setKolamP(0)
    setValues((v) => ({ ...v, date: '' }))
  }

  const field = (k, label, input) => (
    <label className={`field ${errors[k] ? 'has-error' : ''}`}>
      <span className="field-label">{label}</span>
      {input}
      {errors[k] && (
        <span className="field-error" id={`err-${k}`} role="alert">
          {errors[k]}
        </span>
      )}
    </label>
  )

  return (
    <div className={`drawer ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <button type="button" className="drawer-veil" tabIndex={-1} onClick={close} aria-label={t(c.close)} />
      <div className="paper" role="dialog" aria-modal="true" aria-labelledby="form-title" ref={panel} data-lenis-prevent style={edges}>
        <button type="button" className="paper-close" onClick={close} data-magnetic>
          {t(c.close)}
        </button>

        {stage !== 'sent' ? (
          <form onSubmit={submit} noValidate className={stage === 'pressing' ? 'is-pressing' : ''}>
            <h2 id="form-title" className="paper-title">{t(c.title)}</h2>
            {field('name', t(c.name), <input ref={first} type="text" autoComplete="name" value={values.name} onChange={set('name')} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'err-name' : undefined} />)}
            {field('phone', t(c.phone), <input type="tel" inputMode="tel" autoComplete="tel" placeholder="98XXX XXXXX" value={values.phone} onChange={set('phone')} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'err-phone' : undefined} />)}
            {field(
              'event',
              t(c.event),
              <select value={values.event} onChange={set('event')}>
                {c.events.map((e) => (
                  <option key={e.id} value={e.id}>
                    {pick(e, lang)}
                  </option>
                ))}
              </select>
            )}
            <div className="field-row">
              {field('date', t(c.date), <input type="date" min={todayIso} value={values.date} onChange={set('date')} aria-invalid={!!errors.date} aria-describedby={errors.date ? 'err-date' : undefined} />)}
              {field('guests', t(c.guests), <input type="number" inputMode="numeric" min="5" max="5000" step="10" placeholder="400" value={values.guests} onChange={set('guests')} aria-invalid={!!errors.guests} aria-describedby={errors.guests ? 'err-guests' : undefined} />)}
            </div>
            {values.date && site.booking.muhurtham.includes(values.date) && (
              <p className="paper-note">
                <span className="day-mark" aria-hidden="true" />
                {formatDate(values.date, lang)}, {t(c.muhurthamTag)}
              </p>
            )}

            <div className="seal-row">
              <button type="submit" className="seal" aria-label={t(c.sealLabel)} data-magnetic>
                <Seal pressed={stage === 'pressing'} />
              </button>
              <p className="seal-hint">{t(c.sealHint)}</p>
            </div>
          </form>
        ) : (
          <div className="sent" aria-live="polite">
            <KolamSVG name="success" progress={kolamP} mode="line" className="sent-kolam" />
            <h2 id="form-title" className="paper-title">{t(c.successTitle)}</h2>
            <p className="paper-body">{t(c.successBody)}</p>
            <a className="paper-link" href={waUrl} target="_blank" rel="noopener noreferrer">
              {t(c.fallback)}
            </a>
            <button type="button" className="paper-again" onClick={reset}>
              {t(c.another)}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
