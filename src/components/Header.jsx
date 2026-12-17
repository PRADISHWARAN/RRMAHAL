import { useStore } from '../lib/store.js'
import { useT } from '../lib/i18n.js'
import { site } from '../site.config.js'
import { startSound, stopSound } from '../lib/audio.js'
import { track, telLink } from '../lib/marketing.js'
import { scrollToTarget } from '../lib/scroll.js'
import KolamSVG from './KolamSVG.jsx'

/** Thin top bar: mark, language, sound, call. Nothing else competes with the scene. */
export default function Header() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const setLang = useStore((s) => s.setLang)
  const soundOn = useStore((s) => s.soundOn)
  const c = site.copy.nav

  const toggleSound = async () => {
    if (soundOn) {
      stopSound()
      useStore.setState({ soundOn: false })
    } else {
      await startSound()
      useStore.setState({ soundOn: true })
    }
  }

  return (
    <header className="bar">
      <a
        className="bar-mark"
        href="#arrival"
        data-magnetic
        onClick={(e) => {
          e.preventDefault()
          scrollToTarget(0)
        }}
      >
        <KolamSVG name="mark" progress={1} className="bar-kolam" title={t(site.hall.name)} />
        <span className="bar-name">{t(site.hall.name)}</span>
      </a>
      <nav className="bar-tools" aria-label={lang === 'ta' ? 'அமைப்புகள்' : 'Settings'}>
        <div className="lang" role="group" aria-label="Language">
          <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')} lang="en" aria-label={c.langEn}>
            <span className="long">{c.langEn}</span>
            <span className="short" aria-hidden="true">EN</span>
          </button>
          <button type="button" aria-pressed={lang === 'ta'} onClick={() => setLang('ta')} lang="ta" aria-label={c.langTa}>
            <span className="long">{c.langTa}</span>
            <span className="short" aria-hidden="true">த</span>
          </button>
        </div>
        <button type="button" className={`sound ${soundOn ? 'is-on' : ''}`} aria-pressed={soundOn} onClick={toggleSound} data-magnetic>
          <svg viewBox="0 0 28 12" aria-hidden="true" className="sound-wave">
            <path d="M0 6 Q 3.5 0 7 6 T 14 6 T 21 6 T 28 6" />
          </svg>
          <span>{soundOn ? t(c.soundOn) : t(c.soundOff)}</span>
        </button>
        <a className="call" href={telLink()} onClick={() => track('Contact', { method: 'call', location: 'header' })} data-magnetic>
          {t(c.call)}
        </a>
      </nav>
    </header>
  )
}
