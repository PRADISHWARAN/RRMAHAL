import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces/full.css'
import '@fontsource/alegreya-sans/400.css'
import '@fontsource/alegreya-sans/500.css'
import '@fontsource-variable/noto-sans-tamil/index.css'
import './admin.css'
import KolamSVG from '../components/KolamSVG.jsx'
import { calendarApi, demo } from '../lib/calendarApi.js'
import { useCalendar } from '../lib/useCalendar.js'
import { formatDate, iso, MONTHS, WEEKDAYS, tamilSpan } from '../lib/tamilCalendar.js'
import { dayDetails } from '../lib/tamilDates.js'

const apiPromise = calendarApi(true)

function SignIn({ api, t }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(false)
  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError(false)
    try {
      const result = await api.auth.signInWithPassword({
        email: form.get('email').trim(), password: form.get('password'),
      })
      if (result.error) setError(true)
    } catch {
      setError(true)
    } finally {
      setPending(false)
    }
  }
  return (
    <form onSubmit={submit}>
      <h1>{t('Owner sign in', 'உரிமையாளர் உள்நுழைவு')}</h1>
      <label>{t('Email', 'மின்னஞ்சல்')}<input name="email" type="email" autoComplete="username" required /></label>
      <label>{t('Password', 'கடவுச்சொல்')}<input name="password" type="password" autoComplete="current-password" required /></label>
      {error && <p role="alert">{t('Could not sign in. Check your details and connection.', 'உள்நுழைய முடியவில்லை. விவரங்களைச் சரிபார்க்கவும்.')}</p>}
      <button className="primary" disabled={pending}>{pending ? t('Signing in…', 'உள்நுழைகிறது…') : t('Sign in', 'உள்நுழையவும்')}</button>
    </form>
  )
}

function Lock({ open = false }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="4.5" y="10" width="15" height="11" rx="2" />
    <path d={open ? 'M7 10V7a5 5 0 0 1 10 0' : 'M7 10V7a5 5 0 0 1 10 0v3'} />
    <path d="M12 14v3" />
  </svg>
}

function BookingPanel({ api, t, lang }) {
  const { today, months, status, booked, refresh } = useCalendar(api)
  const [selected, select] = useState(today)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [confirm, setConfirm] = useState(null)
  const date = selected < today ? today : selected
  const { summary } = dayDetails(date, lang)
  const publicLink = `../?${demo ? 'demo=1&' : ''}month=${date.slice(0, 7)}#calendar`
  const month = months.findIndex(({ y, m }) => iso(y, m, 1).slice(0, 7) === date.slice(0, 7))
  const { y, m } = months[month]
  const first = new Date(y, m, 1).getDay()
  const days = new Date(y, m + 1, 0).getDate()
  const locked = booked.has(date)
  const ready = status === 'ready'
  const confirming = confirm?.date === date && confirm.lock === !locked
  const lockText = t('Mark as booked', 'முன்பதிவு செய்')
  const unlockText = t('Reopen date', 'முன்பதிவை நீக்கு')
  const bookedText = t('Booked', 'முன்பதிவானது')
  const freeText = t('Open for enquiries', 'விசாரிக்கலாம்')
  const upcoming = [...booked].filter(day => day >= today)
  const inMonth = upcoming.filter(day => day.startsWith(date.slice(0, 7))).length

  function pick(day) {
    setConfirm(null)
    setMessage('')
    select(day)
  }
  function selectDay(day) {
    pick(day)
    if (window.matchMedia('(max-width: 830px)').matches) {
      document.querySelector('.selection')?.scrollIntoView({ block: 'nearest' })
    }
  }
  function move(i) {
    const target = months[i]
    pick(i === 0 ? today : iso(target.y, target.m, 1))
  }
  async function save() {
    if (!confirming || !ready || saving) return
    setSaving(true)
    setMessage('')
    try {
      await api.change(date, confirm.lock)
      setMessage(t('Saved', 'சேமிக்கப்பட்டது') + ' · ' + formatDate(date, lang))
    } catch {
      setMessage(t('Change not confirmed. Check the calendar again.', 'சேமித்ததை உறுதிசெய்ய முடியவில்லை. மீண்டும் சரிபார்க்கவும்.'))
    } finally {
      setConfirm(null)
      await refresh()
      setSaving(false)
    }
  }
  return (
    <main>
      {demo && <p className="preview">{t('Local preview · Test dates stay in this browser.', 'உள்ளூர் முன்னோட்டம் · தேதிகள் இந்த உலாவியில் மட்டுமே சேமிக்கப்படும்.')}</p>}
      <div className="heading">
        <div>
          <h1>{t('Booking calendar', 'முன்பதிவு நாட்காட்டி')}</h1>
          <p>{t('Select a day to mark it booked or reopen it.', 'முன்பதிவு செய்ய அல்லது நீக்க ஒரு தேதியைத் தேர்ந்தெடுக்கவும்.')}</p>
        </div>
        <a href={publicLink} target="_blank" rel="noopener noreferrer">{t('View public calendar', 'பொது நாட்காட்டி')} ↗</a>
      </div>
      {status === 'error' && <div role="alert">{t('Unable to refresh dates. Editing is paused.', 'தேதிகளைப் பெற முடியவில்லை.')} <button onClick={refresh}>{t('Retry', 'மீண்டும் முயல்க')}</button></div>}
      <div className="workspace">
        <section className="sheet" aria-labelledby="month">
          <div className="months">
            <button onClick={() => move(month - 1)} disabled={saving || !month} aria-label={t('Previous month', 'முந்தைய மாதம்')}>‹</button>
            <div>
              <h2 id="month" aria-live="polite">{MONTHS[lang][m]} <span>{y}</span></h2>
              <p lang="ta">{tamilSpan(y, m).map(s => s.ta).join(' – ')}</p>
            </div>
            <button onClick={() => move(month + 1)} disabled={saving || month === months.length - 1} aria-label={t('Next month', 'அடுத்த மாதம்')}>›</button>
          </div>
          <div className="week">
            {WEEKDAYS[lang].map(d => <span key={d}>{d}</span>)}
            {Array.from({ length: days }, (_, i) => {
              const key = iso(y, m, i + 1)
              const busy = booked.has(key)
              return <button key={key} data-date={key} className={busy ? 'booked' : ''}
                style={i === 0 ? { gridColumnStart: first + 1 } : undefined}
                aria-pressed={key === date} aria-current={key === today ? 'date' : undefined}
                aria-label={formatDate(key, lang) + (ready && key >= today ? ', ' + (busy ? bookedText : freeText) : '')}
                disabled={key < today || saving || !ready} onClick={() => selectDay(key)}>
                {i + 1}{busy && <Lock />}
              </button>
            })}
          </div>
          <div className="legend">
            <span><Lock />{bookedText}{ready && ' · ' + inMonth}</span>
            <button disabled={saving} onClick={() => pick(today)}>{t('Today', 'இன்று')}</button>
          </div>
        </section>
        <aside>
          <section className="selection">
            <KolamSVG className="watermark" />
            <p className="eyebrow">{t('Selected date', 'தேர்ந்தெடுத்த தேதி')}</p>
            <h2>{formatDate(date, lang)}</h2>
            {summary && <p>{summary}</p>}
            <p className="status"><Lock open={!locked} />{ready ? (locked ? bookedText : freeText) : t('Checking dates…', 'சரிபார்க்கிறோம்…')}</p>
            <p>{t('Guests can always call or WhatsApp you to confirm.', 'எந்தத் தேதிக்கும் விருந்தினர்கள் உங்களைத் தொடர்பு கொள்ளலாம்.')}</p>
            {confirming ? (
              <div className="confirm">
                <p>{locked ? t('Remove the booked label for this day?', 'முன்பதிவை நீக்கவா?') : t('Show this full day as booked?', 'இந்த நாள் முழுவதையும் முன்பதிவாகக் காட்டவா?')}</p>
                <button className="primary" disabled={!ready || saving} onClick={save}>{saving ? t('Saving…', 'சேமிக்கிறது…') : t('Confirm', 'உறுதி செய்')}</button>
                <button disabled={saving} onClick={() => setConfirm(null)}>{t('Cancel', 'ரத்து செய்')}</button>
              </div>
            ) : (
              <button className="primary" disabled={!ready || saving} onClick={() => { setMessage(''); setConfirm({ date, lock: !locked }) }}>
                <Lock open={locked} />{locked ? unlockText : lockText}
              </button>
            )}
            <div role="status">{message}</div>
          </section>
          <section className="upcoming">
            <h3>{t('Upcoming bookings', 'அடுத்த முன்பதிவுகள்')}</h3>
            {ready && !upcoming.length && <p>{t('No dates marked booked.', 'முன்பதிவுகள் இல்லை.')}</p>}
            <div>
              {upcoming.map(day => <button key={day} disabled={saving} onClick={() => selectDay(day)}>
                {formatDate(day, lang)} <span aria-hidden="true">↗</span>
              </button>)}
            </div>
          </section>
        </aside>
      </div>
    </main>
  )
}

function Admin() {
  const [lang, setLang] = useState('en')
  const t = (en, ta) => lang === 'ta' ? ta : en
  const [api, setApi] = useState(null)
  const [user, setUser] = useState(null)
  const [state, setState] = useState('loading')
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  useEffect(() => {
    let active = true
    let subscription
    apiPromise.then(client => {
      if (!active) return
      if (!client) return setState('setup')
      setApi(client)
      if (demo) return setState('owner')
      subscription = client.auth.onAuthStateChange((event, session) => {
        setUser(session?.user.id || null)
        if (!session) setState('login')
      }).data.subscription
    }).catch(() => { if (active) setState('error') })
    return () => {
      active = false
      subscription?.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!user || !api) return
    let active = true
    setState('loading')
    api.isOwner(user).then(ok => {
      if (active) setState(ok ? 'owner' : 'denied')
    }).catch(() => { if (active) setState('error') })
    return () => { active = false }
  }, [user, api])

  return (
    <>
      <header>
        <div className="brand"><KolamSVG />RR Mahal <span>{t('Owner', 'உரிமையாளர்')}</span></div>
        <div className="tools">
          <button onClick={() => setLang(t('ta', 'en'))}>{t('தமிழ்', 'English')}</button>
          {user && <button onClick={() => api.auth.signOut({ scope: 'local' })}>{t('Sign out', 'வெளியேறு')}</button>}
        </div>
      </header>
      {state === 'owner' ? <BookingPanel api={api} t={t} lang={lang} /> : (
        <main className="signin">
          <KolamSVG />
          {state === 'loading' && <p role="status">{t('Checking access…', 'சரிபார்க்கிறோம்…')}</p>}
          {state === 'login' && <SignIn api={api} t={t} />}
          {state === 'denied' && <p role="alert">{t('This account does not have calendar access.', 'இந்தக் கணக்கிற்கு அனுமதி இல்லை.')}</p>}
          {state === 'error' && <p role="alert">{t('Could not check access. Refresh to try again.', 'சரிபார்க்க முடியவில்லை. மீண்டும் முயல்க.')}</p>}
          {state === 'setup' && <>
            <h1>{t('Booking calendar', 'முன்பதிவு நாட்காட்டி')}</h1>
            <p>{t('Connect Supabase to enable owner access.', 'உரிமையாளர் அணுகலுக்கு Supabase இணைப்பு தேவை.')}</p>
            {import.meta.env.DEV && <a className="primary" href="?demo=1">{t('Open local preview', 'முன்னோட்டம்')}</a>}
          </>}
          <a href="../">← {t('Return to website', 'இணையதளம்')}</a>
        </main>
      )}
    </>
  )
}

createRoot(document.getElementById('root')).render(<Admin />)
