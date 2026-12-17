import { lazy, Suspense, useEffect } from 'react'
import { useStore, rig } from './lib/store.js'
import { initScroll } from './lib/scroll.js'
import Experience from './three/Experience.jsx'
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

// The 360° tour (Photo Sphere Viewer) is its own chunk, loaded on demand.
const TourGate = lazy(() => import('./components/tour/TourGate.jsx'))

export default function App() {
  const lang = useStore((s) => s.lang)
  const loaded = useStore((s) => s.loaded)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dataset.lang = lang
  }, [lang])

  // smooth scroll starts once the preloader lifts
  useEffect(() => {
    if (loaded) initScroll()
  }, [loaded])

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
      <Experience />
      <a className="skip" href="#calendar">{lang === 'ta' ? 'முன்பதிவுக்குச் செல்ல' : 'Skip to booking'}</a>
      <Header />
      <main id="journey" className={loaded ? 'is-loaded' : ''}>
        <Arrival />
        <Entering />
        <MandapamSection />
        <Spaces />
        <StepInside />
        <Calendar />
        <Farewell />
      </main>
      <WhatsAppFloat />
      <PhotoOverlay />
      <EnquiryDrawer />
      <Suspense fallback={null}>
        <TourGate />
      </Suspense>
      <Preloader />
      <Grain />
      <Cursor />
    </>
  )
}
