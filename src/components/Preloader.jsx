import { useEffect, useState } from 'react'
import { useStore } from '../lib/store.js'
import { useT } from '../lib/i18n.js'
import { site } from '../site.config.js'
import { prefersReducedMotion } from '../lib/perf.js'
import KolamSVG from './KolamSVG.jsx'

// The intro has a time limit independent of frame rate and photo downloads.
export default function Preloader() {
  const t = useT()
  const simple = useStore((s) => s.simple)
  const loaded = useStore((s) => s.loaded)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const reveal = () => useStore.setState({ loaded: true })
    if (simple || prefersReducedMotion()) {
      reveal()
      return
    }
    const id = setTimeout(reveal, 950)
    return () => clearTimeout(id)
  }, [simple])

  useEffect(() => {
    if (!loaded) return
    const id = setTimeout(() => setGone(true), 650)
    return () => clearTimeout(id)
  }, [loaded])

  if (gone || simple || prefersReducedMotion()) return null
  return (
    <div className={`loader ${loaded ? 'is-out' : ''}`} role="status">
      <KolamSVG name="loader" className="loader-kolam" />
      <p className="loader-label">{t(site.copy.loader)}</p>
    </div>
  )
}
