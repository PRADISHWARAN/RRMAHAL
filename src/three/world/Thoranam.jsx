import { useMemo, useRef, useLayoutEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { ARCH } from '../layout.js'
import { rng, sagCurve } from '../utils/common.js'

/**
 * Thoranam across the arch: mango leaves and marigolds on a cord, plus
 * marigold-and-jasmine strands down the inner faces of the pillars.
 * Everything sways a little, as if the evening breeze comes off the road.
 */
function mangoLeaf() {
  // pointed leaf hanging tip-down from its stalk at the origin
  const s = new THREE.Shape()
  const L = 0.34
  const W = 0.055
  s.moveTo(0, 0)
  s.bezierCurveTo(W, -L * 0.18, W * 1.1, -L * 0.6, 0, -L)
  s.bezierCurveTo(-W * 1.1, -L * 0.6, -W, -L * 0.18, 0, 0)
  const g = new THREE.ShapeGeometry(s, 8)
  // a gentle fold along the midrib and a curl towards the viewer
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    p.setZ(i, Math.abs(x) * 0.5 + (y * y) * 0.6)
  }
  g.computeVertexNormals()
  return g
}

function marigold(radius = 0.055) {
  const g = new THREE.IcosahedronGeometry(radius, 2)
  const p = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const n = v.clone().normalize()
    // ruffled petals: layered ridges
    const ruff = 1 + 0.12 * Math.sin(n.x * 23 + n.y * 17) * Math.sin(n.z * 19 - n.y * 13) + 0.06 * Math.sin(n.y * 40)
    v.copy(n.multiplyScalar(radius * ruff))
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

export default function Thoranam() {
  const leaves = useRef()
  const flowers = useRef()
  const jasmine = useRef()

  const data = useMemo(() => {
    const rand = rng(31)
    const zf = ARCH.z + ARCH.beamD / 2 + 0.04
    const yTop = ARCH.beamY - 0.12
    const half = ARCH.pillarX - ARCH.pillarW / 2 - 0.02
    const cord = sagCurve(new THREE.Vector3(-half, yTop, zf), new THREE.Vector3(half, yTop, zf), 0.32, 40)
    const curve = new THREE.CatmullRomCurve3(cord)
    const leafList = []
    const flowerList = []
    const jasList = []
    const N = 26
    for (let i = 0; i <= N; i++) {
      const p = curve.getPoint(i / N)
      if (i % 2 === 0) leafList.push({ p, phase: rand() * 6.28, tilt: (rand() - 0.5) * 0.3 })
      else flowerList.push({ p: p.clone().add(new THREE.Vector3(0, -0.06, 0.01)), phase: rand() * 6.28, hang: 0, color: rand() > 0.45 ? '#e8890f' : '#f2b31b' })
    }
    // vertical strands on the inner faces of both pillars
    for (const sx of [-1, 1]) {
      for (const dz of [-0.28, 0.28]) {
        const x = sx * (half - 0.04)
        for (let k = 0; k < 15; k++) {
          const y = yTop - 0.08 - k * 0.135
          const p = new THREE.Vector3(x, y, ARCH.z + dz)
          const phase = rand() * 6.28
          if (k % 3 === 2) jasList.push({ p, phase, k })
          else flowerList.push({ p, phase, hang: k, color: k % 3 === 0 ? '#e8890f' : '#f2b31b', strand: true })
        }
      }
    }
    return { cord, leafList, flowerList, jasList }
  }, [])

  const leafGeo = useMemo(mangoLeaf, [])
  const flowerGeo = useMemo(() => marigold(0.055), [])
  const jasGeo = useMemo(() => new THREE.IcosahedronGeometry(0.026, 1), [])
  const cordGeo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(data.cord), 60, 0.01, 5, false), [data])

  useLayoutEffect(() => {
    const c = new THREE.Color()
    data.flowerList.forEach((f, i) => flowers.current.setColorAt(i, c.set(f.color)))
    flowers.current.instanceColor.needsUpdate = true
  }, [data])

  const m = useMemo(() => new THREE.Matrix4(), [])
  const q = useMemo(() => new THREE.Quaternion(), [])
  const e = useMemo(() => new THREE.Euler(), [])
  const one = useMemo(() => new THREE.Vector3(1, 1, 1), [])
  const tmp = useMemo(() => new THREE.Vector3(), [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const wind = 0.6 + 0.4 * Math.sin(t * 0.37)
    data.leafList.forEach((l, i) => {
      e.set(0.22 * wind * Math.sin(t * 1.7 + l.phase) - 0.15, 0, l.tilt + 0.1 * Math.sin(t * 1.3 + l.phase))
      q.setFromEuler(e)
      m.compose(l.p, q, one)
      leaves.current.setMatrixAt(i, m)
    })
    leaves.current.instanceMatrix.needsUpdate = true

    data.flowerList.forEach((f, i) => {
      const sway = f.strand ? Math.pow(f.hang / 14, 1.5) * 0.05 * wind : 0.015 * wind
      tmp.set(
        f.p.x + Math.sin(t * 1.1 + f.phase) * sway * (f.strand ? 0.4 : 1),
        f.p.y,
        f.p.z + Math.sin(t * 1.4 + f.phase * 0.7) * sway
      )
      e.set(t * 0.2 + f.phase, f.phase, 0)
      q.setFromEuler(e)
      m.compose(tmp, q, one)
      flowers.current.setMatrixAt(i, m)
    })
    flowers.current.instanceMatrix.needsUpdate = true

    data.jasList.forEach((j, i) => {
      const sway = Math.pow(j.k / 14, 1.5) * 0.05 * wind
      tmp.set(j.p.x + Math.sin(t * 1.1 + j.phase) * sway * 0.4, j.p.y, j.p.z + Math.sin(t * 1.4 + j.phase) * sway)
      m.compose(tmp, q.identity(), one)
      jasmine.current.setMatrixAt(i, m)
    })
    jasmine.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      <mesh geometry={cordGeo}>
        <meshStandardMaterial color="#4b3320" roughness={0.9} />
      </mesh>
      <instancedMesh ref={leaves} args={[leafGeo, undefined, data.leafList.length]} frustumCulled={false}>
        <meshStandardMaterial color="#3b5c22" roughness={0.55} metalness={0} side={THREE.DoubleSide} envMapIntensity={0.4} />
      </instancedMesh>
      <instancedMesh ref={flowers} args={[flowerGeo, undefined, data.flowerList.length]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.75} metalness={0} emissive="#5a2400" emissiveIntensity={0.25} envMapIntensity={0.3} />
      </instancedMesh>
      <instancedMesh ref={jasmine} args={[jasGeo, undefined, data.jasList.length]} frustumCulled={false}>
        <meshStandardMaterial color="#f6f0e4" roughness={0.6} emissive="#6b5a40" emissiveIntensity={0.3} />
      </instancedMesh>
    </group>
  )
}
