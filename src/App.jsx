import { Component, lazy, Suspense, useEffect, useState } from 'react'
import { useStore, rig } from './lib/store.js'
import { initScroll, scrollToTarget, unlockScroll } from './lib/scroll.js'
import KolamSVG from './components/KolamSVG.jsx'
import { site } from './site.config.js'
import { useT } from './lib/i18n.js'
import { usePublicCalendar } from './lib/useCalendar.js'
import Preloader from './components/Preloader.jsx'
import Header from './components/Header.jsx'
import Cursor from './components/Cursor.jsx'
import Grain from './components/Grain.jsx'
import WhatsAppFloat from './components/WhatsAppFloat.jsx'
import PhotoOverlay from './components/PhotoOverlay.jsx'
import EnquiryDrawer from './components/EnquiryDrawer.jsx'
import Arrival from './components/sections/Arrival.jsx'
import Entering from './components/sections/Entering.jsx'
import MandapamSection from './components/sections/MandapamSection.jsx'
import Spaces from './components/sections/Spaces.jsx'
import StepInside from './components/sections/StepInside.jsx'
import Calendar from './components/sections/Calendar.jsx'
import Farewell from './components/sections/Farewell.jsx'

const Experience = lazy(() => import('./three/Experience.jsx'))
const TourGate = lazy(() => import('./components/tour/TourGate.jsx'))

// A graphics failure must still leave the phone, photos and calendar usable.
class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    useStore.setState({ simple: true })
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function App() {
  const t = useT()
  const calendar = usePublicCalendar()
  const simple = useStore((s) => s.simple)
  const sceneReady = useStore((s) => s.sceneReady)
  const viewingPhoto = useStore((s) => s.photoIndex >= 0)
  const [startScene, setStartScene] = useState(false)
  const busy = useStore((s) => s.tourWanted || s.formOpen || s.photoIndex >= 0)
  const lang = useStore((s) => s.lang)
  const loaded = useStore((s) => s.loaded)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dataset.lang = lang
  }, [lang])

  // smooth scroll starts once the preloader lifts
  useEffect(() => {
    if (!loaded) return
    initScroll()
    if (location.hash === '#calendar') scrollToTarget('#calendar', { immediate: true })
    // Paint the contact and booking controls before the first GPU compile.
    const id = setTimeout(() => setStartScene(true), 450)
    return () => clearTimeout(id)
  }, [loaded])

  // Release a tour interrupted by context loss or a failed viewer download.
  useEffect(() => {
    if (simple && useStore.getState().tourWanted) {
      useStore.setState({ tourWanted: false, tourOpen: false })
      unlockScroll()
    }
  }, [simple])

  // pointer for parallax (normalised −1..1)
  useEffect(() => {
    const onMove = (e) => {
      rig.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      rig.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <>
      {(simple || !sceneReady) && <div className="backdrop"><KolamSVG name="loader" /></div>}
      {!simple && (
        <SceneBoundary>
          {startScene && <Suspense fallback={null}><Experience /></Suspense>}
          <Suspense fallback={null}><TourGate /></Suspense>
        </SceneBoundary>
      )}
      <div inert={busy || !loaded} style={viewingPhoto ? { visibility: 'hidden' } : undefined}>
        <a className="skip" href="#calendar">{t(site.copy.nav.skip)}</a>
        <Header />
        <main id="journey" className={`${loaded ? 'is-loaded' : ''} ${simple ? 'simple' : ''}`}>
          <Arrival />
          <Entering />
          <MandapamSection />
          <Spaces />
          {!simple && <StepInside />}
          <Calendar calendar={calendar} />
          <Farewell />
        </main>
      </div>
      <WhatsAppFloat />
      <PhotoOverlay />
      <EnquiryDrawer booked={calendar.booked} />
      <Preloader />
      <Grain />
      <Cursor />
    </>
  )
}
