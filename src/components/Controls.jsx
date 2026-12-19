import { useT } from '../lib/i18n.js'
import { useStore } from '../lib/store.js'
import { scrollToTarget } from '../lib/scroll.js'
import { site } from '../site.config.js'

const paths = {
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2-3v6m10-6v6M3 11h18M8 15h1m3 0h1m3 0h1M8 18h1m3 0h1',
  phone: 'M5 3h3l2 5-2.5 2a16 16 0 0 0 6.5 6.5l2-2.5 5 2v3a2 2 0 0 1-2 2C11 21 3 13 3 5a2 2 0 0 1 2-2Z',
  tour: 'M9 16c-4-.5-7-2.1-7-4.3 0-2.6 4.5-4.7 10-4.7s10 2.1 10 4.7c0 2-2.5 3.7-6 4.3M6 13l3 3-3 3M12 4V2m0 20v-2',
  down: 'M12 3v17m-6-6 6 6 6-6',
  map: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  sound: 'M3 10v4m4.5-8v12M12 3v18m4.5-14v10M21 9v6',
  mute: 'M3 10v4h4l5 4V6l-5 4Zm13 0 5 5m0-5-5 5',
  menu: 'M2 8h20M2 16h20',
  close: 'M5 5l14 14M19 5 5 19',
  arrow: 'M3 12h18m-6-6 6 6-6 6',
}

export function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}

export function SectionLink({ to, children, ...props }) {
  const jump = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    const el = document.getElementById(to)
    if (!el) return
    const nearby = Math.abs(el.getBoundingClientRect().top) < 2 * window.innerHeight
    scrollToTarget(el, { immediate: !nearby, duration: 1.1 })
    el.tabIndex = -1
    el.focus({ preventScroll: true })
  }
  return <a href={'#' + to} {...props} onClick={jump}>{children}</a>
}

export function DateLink() {
  const t = useT()
  return <SectionLink to="calendar" className="action action-gold"><Icon name="calendar" />{t(site.copy.nav.dates)}</SectionLink>
}

export function TourButton() {
  const t = useT()
  return (
    <button type="button" className="action action-tour" onClick={() => useStore.setState({ tourWanted: true })}>
      <Icon name="tour" />{t(site.copy.step.cta)}
    </button>
  )
}
