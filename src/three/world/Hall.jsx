import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshReflectorMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { FACADE, HALL, ARCH, J } from '../layout.js'
import { facadeTextures, sideWallTextures } from '../utils/textures.js'
import { box, merge, sagCurve, along, smooth } from '../utils/common.js'
import SerialLights from './SerialLights.jsx'
import { rig } from '../../lib/store.js'

/**
 * The mahal itself. From outside: a cream two-storey facade with lit
 * windows, a name board, a sunshade ledge and a parapet, all hung with
 * serial lights that switch on for the closing shot. From inside: a dark
 * pillared hall with strings of bulbs across the ceiling.
 * Outer faces and inner faces are separate meshes, so the camera can
 * walk in through the door.
 */
const exteriorIntensity = { value: 0 }
const interiorIntensity = { value: 1 }

function facadeShape() {
  const W = FACADE.width / 2
  const s = new THREE.Shape()
  s.moveTo(-W, 0)
  s.lineTo(W, 0)
  s.lineTo(W, FACADE.height)
  s.lineTo(-W, FACADE.height)
  s.closePath()
  const door = new THREE.Path()
  const d = FACADE.doorW / 2
  door.moveTo(-d, 0)
  door.lineTo(-d, FACADE.doorH)
  door.lineTo(d, FACADE.doorH)
  door.lineTo(d, 0)
  door.closePath()
  s.holes.push(door)
  return s
}

function facadeLights() {
  const pts = []
  const strand = []
  let id = 0
  // curtains hanging from the parapet
  for (let x = -FACADE.width / 2 + 0.2; x <= FACADE.width / 2 - 0.2; x += 0.34) {
    const overDoor = Math.abs(x) < FACADE.doorW / 2 + 0.3
    const len = overDoor ? 3.6 : 3.4 + 1.3 * Math.abs(Math.sin(x * 0.9))
    for (let y = FACADE.height + 0.45; y > FACADE.height + 0.45 - len; y -= 0.24) {
      pts.push(x, y, FACADE.z + 0.62)
      strand.push(id)
    }
    id++
  }
  // ground floor curtains between the windows, from the sunshade ledge
  for (let x = -FACADE.width / 2 + 0.3; x <= FACADE.width / 2 - 0.3; x += 0.5) {
    if (Math.abs(x) < FACADE.doorW / 2 + 0.4) continue
    for (let y = FACADE.chajjaY - 0.12; y > 0.6; y -= 0.26) {
      pts.push(x, y, FACADE.z + 0.58)
      strand.push(id)
    }
    id++
  }
  // outlines: parapet, ledge, door
  for (let x = -FACADE.width / 2; x <= FACADE.width / 2; x += 0.16) {
    pts.push(x, FACADE.height + FACADE.parapetH + 0.02, FACADE.z + 0.52, x, FACADE.chajjaY + 0.02, FACADE.z + 1.02)
    strand.push(-1, -1)
  }
  return { points: new Float32Array(pts), strands: new Float32Array(strand) }
}

function archLights() {
  // outline the gopuram tiers in bulbs
  const pts = []
  const z = ARCH.z + ARCH.beamD / 2 + 0.06
  const outline = (w, y0, y1) => {
    for (let x = -w / 2; x <= w / 2; x += 0.14) pts.push(x, y1, z)
    for (let y = y0; y <= y1; y += 0.14) pts.push(-w / 2, y, z, w / 2, y, z)
  }
  outline(ARCH.beamW + 0.1, ARCH.beamY, ARCH.beamY + ARCH.beamH)
  ARCH.tiers.forEach((t) => outline(t.w + 0.28, t.y0, t.y0 + t.h))
  for (let y = 0.5; y < ARCH.beamY; y += 0.14) {
    for (const s of [-1, 1]) pts.push(s * (ARCH.pillarX + ARCH.pillarW / 2 + 0.03), y, z - 0.35)
  }
  return new Float32Array(pts)
}

function ceilingLights() {
  const pts = []
  const y = HALL.ceiling - 0.5
  const add = (a, b, sag, step = 0.3) => {
    const line = sagCurve(a, b, sag, 30)
    for (const p of along(line, step)) pts.push(p.x, p.y, p.z)
  }
  for (const z of [...HALL.pillarZ, -32]) {
    add(new THREE.Vector3(-HALL.pillarX, y, z), new THREE.Vector3(HALL.pillarX, y, z), 0.8)
    add(new THREE.Vector3(-HALL.halfW + 0.3, y, z), new THREE.Vector3(-HALL.pillarX, y, z), 0.5)
    add(new THREE.Vector3(HALL.pillarX, y, z), new THREE.Vector3(HALL.halfW - 0.3, y, z), 0.5)
  }
  for (const x of [-HALL.pillarX, HALL.pillarX, -9.3, 9.3]) {
    add(new THREE.Vector3(x, y + 0.2, HALL.zFront - 1.2), new THREE.Vector3(x, y + 0.2, -36), 0.6, 0.34)
  }
  return new Float32Array(pts)
}

function pillarGeometry() {
  const parts = []
  const shaft = new THREE.CylinderGeometry(0.34, 0.36, HALL.ceiling - 1.2, 8)
  shaft.translate(0, 0.6 + (HALL.ceiling - 1.2) / 2, 0)
  parts.push(shaft)
  parts.push(box(0.95, 0.6, 0.95, 0, 0.3, 0))
  parts.push(box(1.0, 0.36, 1.0, 0, HALL.ceiling - 0.42, 0))
  parts.push(box(0.86, 0.24, 0.86, 0, HALL.ceiling - 0.72, 0))
  return merge(parts)
}
function pillarGold() {
  const parts = []
  for (const y of [0.62, 2.3, HALL.ceiling - 0.86]) {
    const ring = new THREE.CylinderGeometry(0.375, 0.375, 0.06, 8)
    ring.translate(0, y, 0)
    parts.push(ring)
  }
  return merge(parts)
}

export default function Hall({ tier, T }) {
  const tx = useMemo(facadeTextures, [])
  const side = useMemo(sideWallTextures, [])
  const shape = useMemo(facadeShape, [])
  const facadeGeo = useMemo(() => new THREE.ShapeGeometry(shape), [shape])
  const lights = useMemo(facadeLights, [])
  const arch = useMemo(archLights, [])
  const ceiling = useMemo(ceilingLights, [])
  const pGeo = useMemo(pillarGeometry, [])
  const pGold = useMemo(pillarGold, [])
  const facadeMat = useRef()
  const sideMats = useRef([])
  const pillars = useRef()
  const pillarsGold = useRef()

  const depth = HALL.zFront - HALL.zBack
  const sideLen = depth
  const sideMap = useMemo(() => {
    const m = side.map.clone()
    const e = side.emissiveMap.clone()
    for (const t of [m, e]) {
      t.repeat.set(sideLen / side.bay, 1)
      t.needsUpdate = true
    }
    return { m, e }
  }, [side, sideLen])

  const pillarMatrices = useMemo(() => {
    const out = []
    for (const s of [-1, 1]) for (const z of HALL.pillarZ) out.push(new THREE.Matrix4().makeTranslation(s * HALL.pillarX, 0, z))
    return out
  }, [])

  useFrame(() => {
    const Jv = rig.journey
    // serial lights: a hint once the lamps are lit, full glory at the farewell
    const lit = Number.isFinite(rig.igniteAt) ? 0.12 : 0
    exteriorIntensity.value = (lit + (1 - lit) * smooth(J.serialOn[0], J.serialOn[1], Jv)) * T.serial
    interiorIntensity.value = (0.55 + 0.45 * smooth(2.0, 3.2, Jv)) * T.serial
    const glow = 0.35 + 1.25 * smooth(J.serialOn[0] - 0.6, J.serialOn[1], Jv)
    if (facadeMat.current) facadeMat.current.emissiveIntensity = glow
    sideMats.current.forEach((m) => m && (m.emissiveIntensity = glow * 0.9))
  })

  const W = FACADE.width
  const H = FACADE.height
  const fz = FACADE.z
  const inner = '#160b09'

  return (
    <group>
      {/* ───────── exterior ───────── */}
      <mesh geometry={facadeGeo} position={[0, 0, fz]}>
        <meshStandardMaterial ref={facadeMat} map={tx.map} emissiveMap={tx.emissiveMap} emissive="#ffffff" emissiveIntensity={0.35} roughness={0.9} envMapIntensity={0.15} />
      </mesh>
      {/* inside face of the front wall */}
      <mesh geometry={facadeGeo} position={[0, 0, fz - 0.4]} rotation-y={Math.PI}>
        <meshStandardMaterial color={inner} roughness={1} />
      </mesh>
      {/* door reveals and gold frame */}
      <mesh position={[-FACADE.doorW / 2, FACADE.doorH / 2, fz - 0.2]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[0.4, FACADE.doorH]} />
        <meshStandardMaterial color="#8a7458" roughness={0.9} />
      </mesh>
      <mesh position={[FACADE.doorW / 2, FACADE.doorH / 2, fz - 0.2]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[0.4, FACADE.doorH]} />
        <meshStandardMaterial color="#8a7458" roughness={0.9} />
      </mesh>
      <mesh position={[0, FACADE.doorH, fz - 0.2]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[FACADE.doorW, 0.4]} />
        <meshStandardMaterial color="#6d5a44" roughness={0.9} />
      </mesh>
      <group position={[0, 0, fz + 0.04]}>
        <mesh position={[-FACADE.doorW / 2 - 0.08, FACADE.doorH / 2, 0]}><boxGeometry args={[0.16, FACADE.doorH, 0.1]} /><meshStandardMaterial color="#c9a24b" metalness={1} roughness={0.32} /></mesh>
        <mesh position={[FACADE.doorW / 2 + 0.08, FACADE.doorH / 2, 0]}><boxGeometry args={[0.16, FACADE.doorH, 0.1]} /><meshStandardMaterial color="#c9a24b" metalness={1} roughness={0.32} /></mesh>
        <mesh position={[0, FACADE.doorH + 0.08, 0]}><boxGeometry args={[FACADE.doorW + 0.32, 0.16, 0.1]} /><meshStandardMaterial color="#c9a24b" metalness={1} roughness={0.32} /></mesh>
      </group>
      {/* sunshade ledge, parapet, plinth steps */}
      <mesh position={[0, FACADE.chajjaY - 0.08, fz + 0.5]}><boxGeometry args={[W + 0.4, 0.16, 1.0]} /><meshStandardMaterial color="#cdb894" roughness={0.85} /></mesh>
      <mesh position={[0, H + FACADE.parapetH / 2, fz + 0.25]}><boxGeometry args={[W + 0.2, FACADE.parapetH, 0.5]} /><meshStandardMaterial color="#cdb894" roughness={0.85} /></mesh>
      <mesh position={[0, 0.075, fz + 0.72]}><boxGeometry args={[5.2, 0.15, 0.4]} /><meshStandardMaterial color="#8d8173" roughness={0.8} /></mesh>
      <mesh position={[0, 0.15, fz + 0.32]}><boxGeometry args={[5.2, 0.3, 0.4]} /><meshStandardMaterial color="#8d8173" roughness={0.8} /></mesh>

      {/* side walls: windowed outside, dark inside */}
      {[-1, 1].map((s, i) => (
        <group key={s} position={[s * W / 2, H / 2, fz - depth / 2]} rotation-y={s * Math.PI / 2}>
          <mesh>
            <planeGeometry args={[depth, H]} />
            <meshStandardMaterial ref={(el) => (sideMats.current[i] = el)} map={sideMap.m} emissiveMap={sideMap.e} emissive="#ffffff" emissiveIntensity={0.3} roughness={0.9} envMapIntensity={0.1} />
          </mesh>
          <mesh rotation-y={Math.PI} position={[0, 0, -0.4]}>
            <planeGeometry args={[depth, H]} />
            <meshStandardMaterial color={inner} roughness={1} />
          </mesh>
        </group>
      ))}
      {/* roof slab and the ceiling of the hall */}
      <mesh position={[0, H + 0.01, fz - depth / 2]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[W, depth]} />
        <meshStandardMaterial color="#1b120e" roughness={1} />
      </mesh>
      <mesh position={[0, HALL.ceiling, fz - depth / 2]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[W - 0.8, depth - 0.4]} />
        <meshStandardMaterial color="#1a0b0a" roughness={1} />
      </mesh>
      {/* back wall (inside) */}
      <mesh position={[0, H / 2, HALL.zBack + 0.01]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial color="#1e0a0a" roughness={1} />
      </mesh>
      <mesh position={[0, H / 2, HALL.zBack - 0.01]} rotation-y={Math.PI}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial map={sideMap.m} color="#9c8c74" roughness={0.95} />
      </mesh>

      {/* ───────── interior ───────── */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, fz - depth / 2 - 0.2]}>
        <planeGeometry args={[W - 0.8, depth - 0.4]} />
        {T.reflector ? (
          <MeshReflectorMaterial
            blur={[260, 80]}
            resolution={512}
            mixBlur={1}
            mixStrength={1.6}
            roughness={0.85}
            depthScale={0.6}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.2}
            color="#1b100c"
            metalness={0.4}
            mirror={0.5}
          />
        ) : (
          <meshStandardMaterial color="#1d120d" roughness={0.32} metalness={0.25} envMapIntensity={0.5} />
        )}
      </mesh>
      <instancedMesh
        ref={(el) => {
          pillars.current = el
          if (el) {
            pillarMatrices.forEach((m, i) => el.setMatrixAt(i, m))
            el.instanceMatrix.needsUpdate = true
            el.computeBoundingSphere()
          }
        }}
        args={[pGeo, undefined, pillarMatrices.length]}
      >
        <meshStandardMaterial color="#d6c4a2" vertexColors roughness={0.7} envMapIntensity={0.3} />
      </instancedMesh>
      <instancedMesh
        ref={(el) => {
          pillarsGold.current = el
          if (el) {
            pillarMatrices.forEach((m, i) => el.setMatrixAt(i, m))
            el.instanceMatrix.needsUpdate = true
            el.computeBoundingSphere()
          }
        }}
        args={[pGold, undefined, pillarMatrices.length]}
      >
        <meshStandardMaterial color="#c9a24b" metalness={1} roughness={0.3} />
      </instancedMesh>

      <SerialLights points={ceiling} intensity={interiorIntensity} size={0.06} />
      <SerialLights points={lights.points} strands={lights.strands} intensity={exteriorIntensity} size={0.09} chase={1} />
      <SerialLights points={arch} intensity={exteriorIntensity} size={0.08} color="#ffd38a" />
    </group>
  )
}

