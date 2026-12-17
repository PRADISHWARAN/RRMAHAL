import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { ARCH } from '../layout.js'
import { ringBell } from '../../lib/audio.js'
import { useStore } from '../../lib/store.js'

/**
 * Brass temple bells hanging inside the arch. Each is a damped pendulum;
 * hover (or tap) gives it a push and, with sound on, a soft ring.
 */
function bellGeometry() {
  const outer = [
    [0.0, 0.27], [0.035, 0.268], [0.06, 0.25], [0.075, 0.21], [0.08, 0.15],
    [0.088, 0.09], [0.105, 0.04], [0.125, 0.012], [0.13, 0.0],
  ]
  const inner = [
    [0.118, 0.004], [0.1, 0.03], [0.078, 0.09], [0.07, 0.15], [0.064, 0.21], [0.0, 0.235],
  ]
  const pts = [...outer, ...inner].map(([r, y]) => new THREE.Vector2(r, y))
  const g = new THREE.LatheGeometry(pts, 24)
  g.translate(0, -0.27, 0) // hang from the top
  g.computeVertexNormals()
  return g
}

const BELLS = [
  { x: -1.15, len: 0.42, s: 0.9 },
  { x: 0.0, len: 0.55, s: 1.15 },
  { x: 1.15, len: 0.42, s: 0.9 },
]

export default function Bells() {
  const geo = useMemo(bellGeometry, [])
  const refs = useRef([])
  const state = useRef(BELLS.map(() => ({ ax: 0, az: 0, vx: 0, vz: 0 })))
  const soundOn = useStore((s) => s.soundOn)
  const setCursor = useStore((s) => s.setCursor)

  const push = (i, e) => {
    const st = state.current[i]
    const dir = e?.movementX ? Math.sign(e.movementX) : Math.random() > 0.5 ? 1 : -1
    st.vz += 2.2 * dir
    st.vx += (Math.random() - 0.5) * 1.2
    if (soundOn) ringBell(0.8 + Math.random() * 0.4)
  }

  useFrame((s, dt) => {
    const d = Math.min(dt, 1 / 30)
    const t = s.clock.elapsedTime
    state.current.forEach((st, i) => {
      const g = 9.8 / BELLS[i].len
      // gentle breeze keeps them alive
      const breeze = Math.sin(t * 0.9 + i * 1.7) * 0.02
      st.vz += (-g * Math.sin(st.az) - 0.9 * st.vz) * d + breeze * d * 10
      st.vx += (-g * Math.sin(st.ax) - 0.9 * st.vx) * d
      st.az += st.vz * d
      st.ax += st.vx * d
      const r = refs.current[i]
      if (r) r.rotation.set(st.ax, 0, st.az)
    })
  })

  const yHang = ARCH.beamY - 0.02
  return (
    <group position={[0, yHang, ARCH.z - 0.1]}>
      {BELLS.map((b, i) => (
        <group key={i} position={[b.x, 0, 0]} ref={(el) => (refs.current[i] = el)}>
          {/* chain */}
          <mesh position={[0, -b.len / 2, 0]}>
            <cylinderGeometry args={[0.006, 0.006, b.len, 5]} />
            <meshStandardMaterial color="#8a6a2a" metalness={1} roughness={0.4} />
          </mesh>
          <group position={[0, -b.len, 0]} scale={b.s}>
            <mesh geometry={geo}>
              <meshStandardMaterial color="#c9a24b" metalness={1} roughness={0.26} envMapIntensity={1.4} side={THREE.DoubleSide} />
            </mesh>
            {/* clapper */}
            <mesh position={[0, -0.22, 0]}>
              <sphereGeometry args={[0.022, 10, 8]} />
              <meshStandardMaterial color="#6d5220" metalness={1} roughness={0.5} />
            </mesh>
            {/* generous invisible hit area */}
            <mesh
              position={[0, -0.12, 0]}
              visible={false}
              onPointerOver={(e) => {
                e.stopPropagation()
                push(i, e.nativeEvent)
                setCursor(true, 'ring')
              }}
              onPointerOut={() => setCursor(false)}
              onClick={(e) => {
                e.stopPropagation()
                push(i, e.nativeEvent)
              }}
            >
              <sphereGeometry args={[0.26, 8, 6]} />
              <meshBasicMaterial />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  )
}
