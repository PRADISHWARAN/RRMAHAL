import { useMemo, useRef, useLayoutEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { STAGE } from '../layout.js'
import { silkTexture, bananaLeafTexture, stemTexture, backdropTextures } from '../utils/textures.js'
import { rng, clamp } from '../utils/common.js'
import { Cloth, clothGeometry } from './Cloth.js'
import Flames from './Flames.jsx'
import { rig } from '../../lib/store.js'

/**
 * The mandapam: a granite stage, four brass pillars with banana trees tied
 * to the front two, a canopy hung with jasmine, Kanchipuram-silk drapes
 * (real cloth simulation), a gold thiruvachi arch against a kolam backdrop,
 * two kuthuvilakku lamps and the homam fire.
 */
const S = STAGE
const cz = S.center[2]
const top = S.h
const frontZ = cz + S.d / 2
const PX = 3.62
const PZ = [frontZ - 0.6, cz - S.d / 2 + 0.6]

const alwaysLit = { value: 1000 }

/* ───────────────────────────── geometries ─────────────────────────────── */
function lampGeometry() {
  const p = [
    [0, 0], [0.17, 0], [0.17, 0.02], [0.13, 0.05], [0.07, 0.08], [0.05, 0.12], [0.03, 0.15],
    [0.03, 0.45], [0.055, 0.5], [0.03, 0.55], [0.025, 0.8], [0.048, 0.84], [0.03, 0.88],
    [0.035, 0.9], [0.13, 0.94], [0.155, 0.97], [0.14, 0.99], [0.11, 0.975], [0.05, 0.96],
    [0.03, 0.99], [0.03, 1.05], [0.05, 1.09], [0.036, 1.14], [0.0, 1.21],
  ].map(([r, y]) => new THREE.Vector2(r, y))
  return new THREE.LatheGeometry(p, 20)
}

function leafGeometry(len = 1.9, width = 0.56) {
  const g = new THREE.PlaneGeometry(width, len, 3, 16)
  g.translate(0, len / 2, 0)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const t = p.getY(i) / len
    const y = len * (0.9 * t - 1.15 * t * t) + Math.abs(x) * 0.32
    const z = len * t * 0.86
    p.setXYZ(i, x * (1 - 0.25 * t), y, z)
  }
  g.computeVertexNormals()
  return g
}

function thiruvachiGeometry() {
  // outer arch with flame (jwala) points, inner opening as a hole
  const outer = new THREE.Shape()
  const R = 1.62
  const legH = 1.95
  outer.moveTo(-R, 0)
  outer.lineTo(-R, legH)
  const N = 160
  for (let i = 0; i <= N; i++) {
    const th = Math.PI - (i / N) * Math.PI
    const flame = 0.16 * Math.pow(Math.max(0, Math.sin(th * 13.0)), 0.6)
    const r = R + flame
    outer.lineTo(Math.cos(th) * r, legH + Math.sin(th) * r)
  }
  outer.lineTo(R, 0)
  outer.lineTo(R - 0.22, 0)
  outer.lineTo(R - 0.22, legH)
  const r2 = R - 0.22
  for (let i = 0; i <= 60; i++) {
    const th = (i / 60) * Math.PI
    outer.lineTo(Math.cos(th) * r2, legH + Math.sin(th) * r2)
  }
  outer.lineTo(-r2, 0)
  outer.closePath()
  const g = new THREE.ExtrudeGeometry(outer, { depth: 0.07, bevelEnabled: false, curveSegments: 4 })
  return g
}

/* ─────────────────────────────── drapes ───────────────────────────────── */
function useDrape({ width, height, segX, segY, mirror, setup }) {
  return useMemo(() => {
    const cloth = new Cloth({ width, height, segX, segY, mirror })
    setup(cloth)
    for (let i = 0; i < 260; i++) cloth.step(1 / 60, { iterations: 3, wind: 0.4, time: i / 60 })
    const geo = clothGeometry(cloth, width, height)
    return { cloth, geo }
  }, [width, height, segX, segY, mirror]) // eslint-disable-line
}

function Drapes({ T }) {
  const [sx, sy] = T.cloth
  const silk = useMemo(silkTexture, [])
  const rodY = S.canopyY - 0.02
  const rodZ = PZ[0] + 0.2
  const width = PX - 1.15
  const height = rodY - top - 0.15

  const pinTop = (c, mirror) => {
    for (let ix = 0; ix <= c.segX; ix++) {
      const i = c.index(ix, 0)
      const x = (mirror ? -1 : 1) * (ix / c.segX) * width
      c.pin(i, x, 0, 0)
    }
    // tie-back: gather a band of the curtain to the pillar
    const iyT = Math.round(c.segY * 0.56)
    for (let ix = 0; ix <= c.segX; ix++) {
      const k = ix / c.segX
      c.attract.push([c.index(ix, iyT), (mirror ? -1 : 1) * (0.1 + k * 0.08), -height * 0.56, 0.05 + (k - 0.5) * 0.16, 0.06 + 0.12 * k])
    }
  }

  const left = useDrape({ width, height, segX: sx, segY: sy, mirror: false, setup: (c) => pinTop(c, false) })
  const right = useDrape({ width, height, segX: sx, segY: sy, mirror: true, setup: (c) => pinTop(c, true) })
  const valW = PX * 2
  const valance = useDrape({
    width: valW,
    height: 0.62,
    segX: Math.max(18, sx + 12),
    segY: 4,
    mirror: false,
    setup: (c) => {
      const every = Math.max(3, Math.round(c.segX / 6))
      for (let ix = 0; ix <= c.segX; ix += every) c.pin(c.index(ix, 0), (ix / c.segX) * valW, 0, 0)
      c.pin(c.index(c.segX, 0), valW, 0, 0)
    },
  })

  const mat = useMemo(() => {
    const common = { map: silk, side: THREE.DoubleSide, roughness: 0.66, envMapIntensity: 0.12, color: new THREE.Color('#b9a3a0') }
    return T.post
      ? new THREE.MeshPhysicalMaterial({ ...common, sheen: 0.22, sheenRoughness: 0.6, sheenColor: new THREE.Color('#9a6a2a') })
      : new THREE.MeshStandardMaterial(common)
  }, [silk, T.post])

  const frame = useRef(0)
  useFrame((state, dt) => {
    const Jv = rig.journey
    // simulate only while the stage can be seen
    if (Jv < 2.4 || Jv > 10.5) return
    frame.current++
    if (!T.post && frame.current % 2) return // half rate on the lightest tier
    const gust = clamp(Math.abs(rig.velocity) * 0.18, 0, 5)
    const opts = { iterations: T.clothIters, wind: 0.5 + gust, time: state.clock.elapsedTime, gravity: -3.0 }
    const steps = dt > 1 / 40 ? 2 : 1
    for (const d of [left, right, valance]) {
      for (let s = 0; s < steps; s++) d.cloth.step(1 / 60, opts)
      d.cloth.write(d.geo)
    }
  })

  return (
    <group>
      <mesh geometry={left.geo} material={mat} position={[-PX, rodY, rodZ]} />
      <mesh geometry={right.geo} material={mat} position={[PX, rodY, rodZ]} />
      <mesh geometry={valance.geo} material={mat} position={[-PX, rodY + 0.04, rodZ + 0.08]} />
    </group>
  )
}

/* ─────────────────────────────── banana tree ──────────────────────────── */
function BananaTree({ x, flip }) {
  const leafTex = useMemo(bananaLeafTexture, [])
  const stem = useMemo(() => {
    const t = stemTexture()
    t.repeat.set(2, 3)
    return t
  }, [])
  const leaf = useMemo(() => leafGeometry(), [])
  const bunch = useRef()
  const fingers = useMemo(() => {
    const rand = rng(x > 0 ? 3 : 4)
    const out = []
    for (let h = 0; h < 5; h++) {
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 1.4 - 0.7 + h * 0.5
        out.push({ y: -h * 0.07, a, tilt: 0.7 + rand() * 0.3 })
      }
    }
    return out
  }, [x])
  const fGeo = useMemo(() => new THREE.CapsuleGeometry(0.021, 0.11, 3, 6), [])

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    fingers.forEach((f, i) => {
      e.set(0, f.a, f.tilt)
      q.setFromEuler(e)
      const p = new THREE.Vector3(Math.cos(f.a) * 0.07, f.y, -Math.sin(f.a) * 0.07)
      m.compose(p, q, new THREE.Vector3(1, 1, 1))
      bunch.current.setMatrixAt(i, m)
    })
    bunch.current.instanceMatrix.needsUpdate = true
  }, [fingers])

  const stemH = 3.15
  const sway = useRef()
  useFrame((s) => {
    if (sway.current) sway.current.rotation.z = Math.sin(s.clock.elapsedTime * 0.7 + x) * 0.02
  })

  return (
    <group position={[x, top, PZ[0] + 0.14]}>
      <mesh position={[0, stemH / 2, 0]}>
        <cylinderGeometry args={[0.13, 0.16, stemH, 12]} />
        <meshStandardMaterial map={stem} roughness={0.7} envMapIntensity={0.3} />
      </mesh>
      <group ref={sway} position={[0, stemH - 0.05, 0]}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} geometry={leaf} rotation={[0.05 * i, (i / 6) * Math.PI * 2 + (flip ? 0.4 : 0), 0]} scale={0.85 + (i % 3) * 0.12}>
            <meshStandardMaterial map={leafTex} alphaTest={0.4} side={THREE.DoubleSide} roughness={0.55} envMapIntensity={0.4} />
          </mesh>
        ))}
      </group>
      {/* the bunch, hanging towards the stage, and its maroon heart */}
      <group position={[flip ? -0.16 : 0.16, stemH - 0.75, 0.08]}>
        <instancedMesh ref={bunch} args={[fGeo, undefined, fingers.length]}>
          <meshStandardMaterial color="#b0a63c" roughness={0.6} />
        </instancedMesh>
        <mesh position={[0, -0.48, 0]} scale={[0.07, 0.16, 0.07]}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshStandardMaterial color="#5b1422" roughness={0.5} />
        </mesh>
      </group>
    </group>
  )
}

/* ────────────────────────────── jasmine ───────────────────────────────── */
function Jasmine() {
  const ref = useRef()
  const beads = useMemo(() => {
    const out = []
    const y0 = S.canopyY - 0.05
    for (let x = -PX + 0.1; x <= PX - 0.1; x += 0.15) {
      const len = 0.45 + 0.5 * (1 - Math.abs(x) / PX)
      for (let y = 0; y < len; y += 0.048) {
        const rose = Math.round(y / 0.048) % 6 === 5
        out.push({ p: [x, y0 - y, PZ[0] + 0.32], rose })
      }
    }
    // side strands along the canopy
    for (const sx of [-1, 1]) {
      for (let z = PZ[1] + 0.2; z <= PZ[0] - 0.1; z += 0.18) {
        for (let y = 0; y < 0.7; y += 0.05) out.push({ p: [sx * (PX + 0.16), S.canopyY - 0.05 - y, z], rose: Math.round(y / 0.05) % 5 === 4 })
      }
    }
    return out
  }, [])
  const geo = useMemo(() => new THREE.IcosahedronGeometry(0.019, 0), [])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const c = new THREE.Color()
    beads.forEach((b, i) => {
      const s = b.rose ? 1.6 : 1
      m.makeScale(s, s, s).setPosition(...b.p)
      ref.current.setMatrixAt(i, m)
      ref.current.setColorAt(i, c.set(b.rose ? '#8e1717' : '#f6f0e4'))
    })
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor.needsUpdate = true
    ref.current.computeBoundingSphere()
  }, [beads])
  return (
    <instancedMesh ref={ref} args={[geo, undefined, beads.length]}>
      <meshStandardMaterial roughness={0.6} emissive="#5a4a36" emissiveIntensity={0.25} />
    </instancedMesh>
  )
}

/* ───────────────────────────── the stage ──────────────────────────────── */
export default function Mandapam({ T }) {
  const lamp = useMemo(lampGeometry, [])
  const thiru = useMemo(thiruvachiGeometry, [])
  const back = useMemo(backdropTextures, [])

  const flames = useMemo(() => {
    const out = []
    for (const s of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2
        out.push({ x: s * 2.85 + Math.cos(a) * 0.13, y: top + 0.985, z: frontZ - 0.75 + Math.sin(a) * 0.13, delay: 0, scale: 0.8, lift: 0.01 })
      }
    }
    // homam: a small, lively fire
    const r = rng(77)
    for (let k = 0; k < 7; k++) {
      out.push({ x: (r() - 0.5) * 0.28, y: top + 0.2, z: cz + 1.25 + (r() - 0.5) * 0.28, delay: 0, scale: 2.1 + r() * 0.9, lift: 0.02 })
    }
    return out
  }, [])

  const gold = { color: '#c9a24b', metalness: 1, roughness: 0.3, envMapIntensity: 1.2 }

  return (
    <group>
      {/* platform and steps */}
      <mesh position={[0, top / 2, cz]}>
        <boxGeometry args={[S.w, top, S.d]} />
        <meshStandardMaterial color="#21140f" roughness={0.38} metalness={0.15} envMapIntensity={0.6} />
      </mesh>
      <mesh position={[0, top + 0.002, frontZ - 0.002]}>
        <boxGeometry args={[S.w + 0.02, 0.04, 0.04]} />
        <meshStandardMaterial {...gold} />
      </mesh>
      <mesh position={[0, 0.233, frontZ + 0.19]}><boxGeometry args={[4.6, 0.466, 0.38]} /><meshStandardMaterial color="#2a1a13" roughness={0.4} /></mesh>
      <mesh position={[0, 0.1165, frontZ + 0.57]}><boxGeometry args={[4.6, 0.233, 0.38]} /><meshStandardMaterial color="#2a1a13" roughness={0.4} /></mesh>

      {/* brass pillars */}
      {[-1, 1].flatMap((s) =>
        PZ.map((z) => (
          <group key={`${s}${z}`} position={[s * PX, top, z]}>
            <mesh position={[0, (S.canopyY - top) / 2, 0]}>
              <cylinderGeometry args={[0.085, 0.095, S.canopyY - top, 14]} />
              <meshStandardMaterial {...gold} />
            </mesh>
            <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.17, 0.2, 0.12, 14]} /><meshStandardMaterial {...gold} /></mesh>
          </group>
        ))
      )}
      <BananaTree x={-PX - 0.04} />
      <BananaTree x={PX + 0.04} flip />

      {/* canopy */}
      <group position={[0, S.canopyY, (PZ[0] + PZ[1]) / 2]}>
        <mesh position={[0, 0.14, 0]}><boxGeometry args={[PX * 2 + 0.5, 0.28, PZ[0] - PZ[1] + 0.5]} /><meshStandardMaterial color="#4a0e0e" roughness={0.6} /></mesh>
        <mesh position={[0, 0.02, 0]}><boxGeometry args={[PX * 2 + 0.56, 0.04, PZ[0] - PZ[1] + 0.56]} /><meshStandardMaterial {...gold} /></mesh>
        <mesh position={[0, 0.4, 0]}><boxGeometry args={[PX * 2 - 0.2, 0.24, PZ[0] - PZ[1] - 0.2]} /><meshStandardMaterial color="#5a1414" roughness={0.6} /></mesh>
        <mesh position={[0, 1.05, 0]} rotation-y={Math.PI / 4}>
          <coneGeometry args={[2.9, 1.05, 4]} />
          <meshStandardMaterial color="#4a0e0e" roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.6, 0]}>
          <latheGeometry args={[[[0, 0], [0.12, 0], [0.14, 0.08], [0.09, 0.16], [0.05, 0.22], [0, 0.4]].map(([r, y]) => new THREE.Vector2(r, y)), 16]} />
          <meshStandardMaterial {...gold} />
        </mesh>
      </group>
      <Jasmine />
      <Drapes T={T} />

      {/* backdrop and thiruvachi */}
      <mesh position={[0, top + 2.15, cz - S.d / 2 + 0.05]}>
        <planeGeometry args={[S.w - 0.4, 4.3]} />
        <meshStandardMaterial map={back.map} emissiveMap={back.emissiveMap} emissive="#ffffff" emissiveIntensity={0.8} roughness={0.7} />
      </mesh>
      <mesh geometry={thiru} position={[0, top, cz - S.d / 2 + 0.2]}>
        <meshStandardMaterial {...gold} roughness={0.25} />
      </mesh>

      {/* kuthuvilakku */}
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={lamp} position={[s * 2.85, top, frontZ - 0.75]}>
          <meshStandardMaterial {...gold} roughness={0.22} />
        </mesh>
      ))}
      {/* homam kundam */}
      <group position={[0, top, cz + 1.25]}>
        <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.6, 0.2, 0.6]} /><meshStandardMaterial color="#7a3c22" roughness={0.9} /></mesh>
        <mesh position={[0, 0.201, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.44, 0.44]} /><meshStandardMaterial color="#1a0a04" emissive="#ff5a10" emissiveIntensity={0.9} /></mesh>
      </group>
      <Flames items={flames} ignite={alwaysLit} seedOffset={0.37} />
    </group>
  )
}
