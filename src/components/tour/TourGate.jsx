import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useStore, rig } from '../../lib/store.js'
import { lockScroll, unlockScroll } from '../../lib/scroll.js'
import { portalOpening } from '../../three/world/Portal.jsx'

const Tour = lazy(() => import('./Tour.jsx'))

/**
 * Choreographs the walk through the portal:
 *   push the camera into the doorway → gold dissolve covers the screen →
 *   pause the 3D loop and mount the viewer → dissolve lifts on the first
 *   panorama. Leaving runs it in reverse.
 */
export default function TourGate() {
  const wanted = useStore((s) => s.tourWanted)
  const open = useStore((s) => s.tourOpen)
  const [phase, setPhase] = useState('idle') // idle | in | covered | live | out
  const veil = useRef()

  useEffect(() => {
    if (!wanted || phase !== 'idle') return
    lockScroll()
    setPhase('in')
    const near = rig.journey > 5.2 && rig.journey < 8.8
    const tl = gsap.timeline()
    if (near) tl.to(rig, { focusPortal: 1, duration: 1.1, ease: 'power2.in' }, 0)
    tl.fromTo(veil.current, { '--r': '0%', opacity: 1 }, { '--r': '160%', duration: 1.15, ease: 'power2.in' }, near ? 0.25 : 0)
    tl.call(() => {
      setPhase('covered')
      useStore.setState({ tourOpen: true })
    })
    return () => tl.kill()
  }, [wanted]) // eslint-disable-line

  const onReady = () => {
    setPhase('live')
    gsap.to(veil.current, { opacity: 0, duration: 0.9, ease: 'power2.out', delay: 0.15 })
  }

  const onClose = () => {
    setPhase('out')
    gsap.fromTo(
      veil.current,
      { '--r': '160%', opacity: 0 },
      {
        opacity: 1,
        duration: 0.55,
        ease: 'power2.in',
        onComplete: () => {
          useStore.setState({ tourOpen: false, tourWanted: false })
          rig.focusPortal = 0
          portalOpening.value = 0
          gsap.to(veil.current, {
            opacity: 0,
            duration: 0.9,
            delay: 0.2,
            ease: 'power2.out',
            onComplete: () => {
              setPhase('idle')
              unlockScroll()
            },
          })
        },
      }
    )
  }

  return (
    <>
      {/* blocks taps only while it is covering the screen, never over the live tour */}
      <div ref={veil} className={`tour-veil ${phase === 'in' || phase === 'covered' || phase === 'out' ? 'is-active' : ''}`} aria-hidden="true" />
      {open && (
        <Suspense fallback={null}>
          <Tour onReady={onReady} onClose={onClose} />
        </Suspense>
      )}
    </>
  )
}
