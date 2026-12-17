import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { rig } from '../lib/store.js'
import { smooth, windowed } from './utils/common.js'
import { STAGE, PORTAL } from './layout.js'

/**
 * Light is the story. Outside, warm point lights rise with the diyas so
 * the gopuram is revealed tier by tier. Inside, the stage burns brightest.
 * The light count never changes (only intensities), so shaders never
 * recompile mid-scroll.
 */
const flicker = (t, s) => 1 + 0.05 * Math.sin(t * 13.1 + s) + 0.04 * Math.sin(t * 7.3 + s * 2.0) + 0.03 * Math.sin(t * 21.7 + s)

export default function Lights({ tier }) {
  const kolam = useRef()
  const base = useRef()
  const tiers = useRef()
  const facade = useRef()
  const stage = useRef()
  const fire = useRef()
  const hall = useRef()
  const portal = useRef()
  const moon = useRef()
  const lite = tier === 'low'

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const age = Number.isFinite(rig.igniteAt) ? t - rig.igniteAt : -1
    const Jv = rig.journey
    const outside = 1 - smooth(2.6, 3.4, Jv) + smooth(9.6, 10.4, Jv)
    const inside = 1 - outside
    if (kolam.current) kolam.current.intensity = 6.5 * smooth(0.6, 2.6, age) * flicker(t, 1) * Math.max(outside, 0.25)
    if (base.current) base.current.intensity = 8 * smooth(2.2, 3.6, age) * flicker(t, 2) * Math.max(outside, 0.2)
    if (tiers.current) tiers.current.intensity = 13 * smooth(3.0, 4.6, age) * flicker(t, 3) * Math.max(outside, 0.2)
    if (facade.current) facade.current.intensity = (3.2 * smooth(3.8, 5.6, age) + 7 * smooth(10.2, 11.6, Jv)) * flicker(t, 4)
    if (stage.current) stage.current.intensity = 24 * (0.25 + 0.75 * inside)
    if (fire.current) fire.current.intensity = 7 * flicker(t * 1.7, 5) * (0.2 + 0.8 * inside)
    if (hall.current) hall.current.intensity = 9 * (0.2 + 0.8 * inside)
    if (portal.current) portal.current.intensity = 8 * windowed(Jv, 5.0, 8.6, 0.6) * (1 + rig.portalHover * 0.6)
    if (moon.current) moon.current.intensity = 0.28
  })

  return (
    <>
      <hemisphereLight args={['#3a1d14', '#0d0907', 0.22]} />
      <directionalLight ref={moon} position={[-30, 40, -60]} color="#f6e7cc" intensity={0.28} />
      {/* outside: revealed by the lamps */}
      <pointLight ref={kolam} position={[0, 0.55, 8.6]} color="#ff9a4a" decay={2} distance={0} intensity={0} />
      <pointLight ref={base} position={[0, 1.2, 2.3]} color="#ffa257" decay={2} intensity={0} />
      <pointLight ref={tiers} position={[0, 7.4, 3.0]} color="#ffb36b" decay={2} intensity={0} />
      {!lite && <pointLight ref={facade} position={[0, 6.0, -4.6]} color="#ffb870" decay={2} intensity={0} />}
      {/* inside */}
      <pointLight ref={stage} position={[0, 5.2, STAGE.center[2] + 1.5]} color="#ffc27a" decay={2} intensity={0} />
      <pointLight ref={fire} position={[0, STAGE.h + 0.7, STAGE.center[2] + 1.25]} color="#ff7a2a" decay={2} intensity={0} />
      {!lite && <pointLight ref={hall} position={[0, 6.6, -16]} color="#ffb46a" decay={2} intensity={0} />}
      <pointLight ref={portal} position={[PORTAL.pos[0] + 1.2, 2.0, PORTAL.pos[2]]} color="#ffb257" decay={2} intensity={0} />

      {/* a warm, low environment so gold and brass have something to reflect */}
      <Environment frames={1} resolution={64} environmentIntensity={0.32}>
        <color attach="background" args={['#0b0705']} />
        <Lightformer form="rect" intensity={1.6} color="#ffb867" position={[0, 6, -6]} scale={[10, 3, 1]} />
        <Lightformer form="ring" intensity={2.4} color="#ffd59a" position={[4, 3, 6]} scale={3} />
        <Lightformer form="rect" intensity={0.8} color="#a0412a" position={[-8, 1, 0]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="circle" intensity={1.2} color="#ffcc88" position={[0, 9, 0]} rotation-x={Math.PI / 2} scale={4} />
      </Environment>
    </>
  )
}
