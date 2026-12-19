import { useEffect, useRef, useState } from 'react'
import { useStore } from '../lib/store.js'
import { useT } from '../lib/i18n.js'
import { site } from '../site.config.js'
import { startSound, stopSound } from '../lib/audio.js'
import { track, telLink } from '../lib/marketing.js'
import KolamSVG from './KolamSVG.jsx'
import { DateLink, Icon, SectionLink } from './Controls.jsx'

export default function Header() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const setLang = useStore((s) => s.setLang)
  const soundOn = useStore((s) => s.soundOn)
  const simple = useStore((s) => s.simple)
  const c = site.copy.nav
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const bar = useRef()
  const toggle = useRef()
  const nextLang = lang === 'en' ? 'ta' : 'en'

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting))
    io.observe(document.querySelector('.arrival-actions'))
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!menu) return
    const outside = (e) => {
      if (!bar.current.contains(e.target)) setMenu(false)
    }
    const escape = (e) => {
      if (e.key === 'Escape') {
        setMenu(false)
        toggle.current.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [menu])

  const toggleSound = async () => {
    if (soundOn) {
      stopSound()
      useStore.setState({ soundOn: false })
    } else {
      try {
        const started = await startSound()
        useStore.setState({ soundOn: started })
      } catch {
        stopSound()
        useStore.setState({ soundOn: false })
      }
    }
  }

  return (
    <header className={`bar ${scrolled ? 'is-scrolled' : ''} ${menu ? 'menu-open' : ''}`} ref={bar}>
      <SectionLink className="bar-mark" to="arrival" aria-label={t(site.hall.name)}>
        <KolamSVG name="mark" className="bar-kolam" />
        <span className="bar-name">{t(site.hall.name)}</span>
      </SectionLink>
      <button type="button" className="menu-toggle" ref={toggle} aria-label={t(menu ? site.copy.spaces.close : c.menu)} aria-expanded={menu} aria-controls="sections" onClick={() => setMenu(!menu)}>
        <Icon name={menu ? 'close' : 'menu'} />
      </button>
      <nav id="sections" className="bar-nav" aria-label={t(site.hall.name)} onClick={() => setMenu(false)}>
        <SectionLink to="mandapam">{t(c.venue)}</SectionLink>
        <SectionLink to="spaces">{t(site.copy.spaces.title)}</SectionLink>
        {!simple && <SectionLink to="step">{t(site.copy.step.cta)}</SectionLink>}
        <SectionLink to="farewell">{t(c.location)}</SectionLink>
        <SectionLink className="menu-dates" to="calendar">{t(c.dates)}</SectionLink>
      </nav>
      <div className="bar-tools">
        <button className="lang" type="button" lang={nextLang} onClick={() => setLang(nextLang)}>
          {nextLang === 'ta' ? c.langTa : c.langEn}
        </button>
        <button type="button" className="sound" aria-pressed={soundOn} aria-label={t(c.sound)} title={t(soundOn ? c.soundOn : c.soundOff)} onClick={toggleSound}>
          <Icon name={soundOn ? 'sound' : 'mute'} />
        </button>
        <a className="call" href={telLink()} aria-label={t(c.call)} onClick={() => track('Contact', { method: 'call', location: 'header' })}>
          <Icon name="phone" /><span>{t(c.call)}</span>
        </a>
        {scrolled && <DateLink />}
      </div>
    </header>
  )
}
