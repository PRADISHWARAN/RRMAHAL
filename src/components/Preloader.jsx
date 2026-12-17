import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { useStore } from '../lib/store.js'
import { useT } from '../lib/i18n.js'
import { site } from '../site.config.js'
import { fontsReady } from '../three/utils/canvasText.js'
import { prefersReducedMotion } from '../lib/perf.js'
import KolamSVG from './KolamSVG.jsx'

/**
 * A gold kolam drawing itself stroke by stroke while the hall loads.
 * Progress blends real loading (fonts, photos, shader compile) with a
 * minimum duration so the kolam always gets to finish its last line.
 */
const MIN_MS = 2600
const MAX_MS = 14000

export default function Preloader() {
  const t = useT()
  const { progress: texP, total } = useProgress()
  const sceneReady = useStore((s) => s.sceneReady)
  const setFlag = useStore((s) => s.setFlag)
  const [fonts, setFonts] = useState(false)
  const [shown, setShown] = useState(0)
  const [out, setOut] = useState(false)
  const [gone, setGone] = useState(false)
  const start = useRef(performance.now())
  const shownRef = useRef(0)

  useEffect(() => {
    fontsReady().then(() => {
      setFonts(true)
      setFlag('fontsReady', true)
    })
  }, [setFlag])

  useEffect(() => {
    let raf
    const reduced = prefersReducedMotion()
    const tick = () => {
      const elapsed = performance.now() - start.current
      const tex = total > 0 ? texP / 100 : Math.min(1, elapsed / 1500)
      const target = (fonts ? 0.15 : 0) + 0.55 * tex + (sceneReady ? 0.3 : 0)
      const timeCap = reduced ? 1 : Math.min(1, elapsed / MIN_MS)
      let goal = Math.min(target, timeCap)
      if (elapsed > MAX_MS) goal = 1 // never hold a guest at the gate
      const next = shownRef.current + (goal - shownRef.current) * 0.08
      shownRef.current = goal >= 0.999 && next > 0.995 ? 1 : next
      setShown(shownRef.current)
      if (shownRef.current < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [fonts, sceneReady, texP, total])

  useEffect(() => {
    if (shown < 1 || out) return
    const id = setTimeout(() => {
      setOut(true)
      setFlag('loaded', true) // lamps start lighting as the curtain lifts
      setTimeout(() => setGone(true), 1400)
    }, 380)
    return () => clearTimeout(id)
  }, [shown, out, setFlag])

  if (gone) return null
  const pct = Math.round(shown * 100)

  return (
    <div className={`loader ${out ? 'is-out' : ''}`} role="status" aria-live="polite" aria-label={`${t(site.copy.loader)} ${pct}%`}>
      <div className="loader-kolam">
        <KolamSVG name="loader" progress={shown} mode="strokes" />
      </div>
      <div className="loader-count">
        <p className="loader-label">{t(site.copy.loader)}</p>
        <p className="loader-num" aria-hidden="true">
          {pct}
          <span>%</span>
        </p>
      </div>
    </div>
  )
}
