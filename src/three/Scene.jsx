import { Suspense, useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore, rig } from '../lib/store.js'
import { TIERS, prefersReducedMotion } from '../lib/perf.js'
import { globals } from './utils/common.js'
import CameraRig from './CameraRig.jsx'
import Lights from './Lights.jsx'
import Sky from './world/Sky.jsx'
import Ground from './world/Ground.jsx'
import Diyas from './world/Diyas.jsx'
import Gopuram from './world/Gopuram.jsx'
import Thoranam from './world/Thoranam.jsx'
import Bells from './world/Bells.jsx'
import Hall from './world/Hall.jsx'
import Palms from './world/Palms.jsx'
import Mandapam from './world/Mandapam.jsx'
import LightShafts from './world/LightShafts.jsx'
import Petals from './world/Petals.jsx'
import FloatingFacts from './world/FloatingFacts.jsx'
import FilmStrip from './world/FilmStrip.jsx'
import Portal from './world/Portal.jsx'

/** Compile shaders before revealing the scene. */
function Ready() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const frames = useRef(0)
  const done = useRef(false)
  useFrame(() => {
    frames.current++
    if (done.current || frames.current < 3) return
    done.current = true
    const finish = () => useStore.getState().setFlag('sceneReady', true)
    if (gl.compileAsync) gl.compileAsync(scene, camera).then(finish, finish)
    else {
      gl.compile(scene, camera)
      finish()
    }
  })
  return null
}

/** Start the lamps when the 3D scene appears. */
function Ignition() {
  const ready = useStore((s) => s.sceneReady)
  const clock = useThree((s) => s.clock)
  useEffect(() => {
    if (!ready) return
    // reduced motion: everything is already lit
    rig.igniteAt = clock.elapsedTime - (prefersReducedMotion() ? 60 : 0)
  }, [ready, clock])
  return null
}

export default function Scene() {
  const tier = useStore((s) => s.tier)
  const T = TIERS[tier]
  const scene = useThree((s) => s.scene)
  const size = useThree((s) => s.size)
  const viewport = useThree((s) => s.viewport)
  const get = useThree((s) => s.get)
  useEffect(() => {
    if (/[?&]debug\b/.test(location.search)) window.__three = get // debugging handle
  }, [get])

  useEffect(() => {
    if (/[?&]debug\b/.test(location.search)) window.__scene = scene // debugging handle
    scene.fog = new THREE.FogExp2('#0D0907', 0.021)
    scene.background = new THREE.Color('#0D0907')
  }, [scene])

  useFrame((state) => {
    // R3F resets its clock when resuming after the tour or enquiry drawer.
    // Preserve how long the lamps have been lit across that reset.
    if (state.clock.elapsedTime < rig.clock) {
      rig.igniteAt -= rig.clock - state.clock.elapsedTime
    }
    globals.uTime.value = state.clock.elapsedTime
    globals.uFogDensity.value = scene.fog ? scene.fog.density : 0
    globals.uViewportH.value = size.height * viewport.dpr
    globals.uPixelRatio.value = viewport.dpr
    rig.clock = state.clock.elapsedTime
  }, -1)

  return (
    <>
      <CameraRig />
      <Lights tier={tier} />
      <Sky />
      <Ground />
      <Diyas />
      <Gopuram />
      <Thoranam />
      <Bells />
      <Hall tier={tier} T={T} />
      {T.palms && <Palms />}
      <Mandapam T={T} />
      <LightShafts T={T} />
      <Petals key={T.petals} count={T.petals} />
      <FloatingFacts />
      <Portal />
      <Suspense fallback={null}>
        <FilmStrip />
      </Suspense>
      <Ignition />
      <Ready />
    </>
  )
}
