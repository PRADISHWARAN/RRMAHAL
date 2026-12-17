import { useMemo, useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { PALMS } from '../layout.js'
import { frondTexture } from '../utils/textures.js'
import { rng } from '../utils/common.js'

/**
 * Coconut palms — black silhouettes against the warm horizon, the way
 * every Chennai suburb looks on a wedding night.
 */
function trunkGeometry() {
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.9, 6, 0),
    new THREE.Vector3(0.4, 12, 0)
  )
  const g = new THREE.TubeGeometry(curve, 14, 0.2, 6, false)
  const p = g.attributes.position
  // taper towards the crown
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i)
    const k = 1 - (y / 12) * 0.35
    const cx = curve.getPoint(Math.min(1, Math.max(0, y / 12))).x
    p.setX(i, cx + (p.getX(i) - cx) * k)
    p.setZ(i, p.getZ(i) * k)
  }
  g.computeVertexNormals()
  return g
}

function crownGeometry() {
  const rand = rng(41)
  const parts = []
  const n = 15
  for (let i = 0; i < n; i++) {
    const len = 3.6 + rand() * 1.2
    const g = new THREE.PlaneGeometry(1.15, len, 1, 10)
    g.translate(0, len / 2, 0)
    const p = g.attributes.position
    // arch the frond up and over, then down
    const droop = 0.8 + rand() * 0.9
    for (let k = 0; k < p.count; k++) {
      const y = p.getY(k)
      const t = y / len
      p.setZ(k, -(t * t) * droop * len * 0.55)
      p.setY(k, y * (1 - t * 0.25))
    }
    const up = (i % 3 === 0 ? 0.9 : 0.35 + rand() * 0.4)
    g.rotateX(-Math.PI / 2 + up) // lift from horizontal
    g.rotateY((i / n) * Math.PI * 2 + rand() * 0.3)
    parts.push(g)
  }
  const merged = mergeList(parts)
  merged.translate(0.4, 12, 0)
  return merged
}

function mergeList(list) {
  let count = 0
  list.forEach((g) => (count += g.attributes.position.count))
  const pos = new Float32Array(count * 3)
  const uv = new Float32Array(count * 2)
  const idx = []
  let o = 0
  list.forEach((g) => {
    pos.set(g.attributes.position.array, o * 3)
    uv.set(g.attributes.uv.array, o * 2)
    g.index.array.forEach((v) => idx.push(v + o))
    o += g.attributes.position.count
  })
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  out.setIndex(idx)
  out.computeVertexNormals()
  return out
}

export default function Palms() {
  const trunks = useRef()
  const crowns = useRef()
  const tGeo = useMemo(trunkGeometry, [])
  const cGeo = useMemo(crownGeometry, [])
  const alpha = useMemo(frondTexture, [])

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    PALMS.forEach(([x, z, h, lean], i) => {
      const s = h / 12
      e.set(0, (i * 1.93) % (Math.PI * 2), lean * 0.25)
      q.setFromEuler(e)
      m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s, s, s))
      trunks.current.setMatrixAt(i, m)
      crowns.current.setMatrixAt(i, m)
    })
    trunks.current.instanceMatrix.needsUpdate = true
    crowns.current.instanceMatrix.needsUpdate = true
    trunks.current.computeBoundingSphere()
    crowns.current.computeBoundingSphere()
  }, [])

  return (
    <group>
      <instancedMesh ref={trunks} args={[tGeo, undefined, PALMS.length]}>
        <meshBasicMaterial color="#060403" />
      </instancedMesh>
      <instancedMesh ref={crowns} args={[cGeo, undefined, PALMS.length]}>
        <meshBasicMaterial color="#050302" alphaMap={alpha} alphaTest={0.5} side={THREE.DoubleSide} transparent={false} />
      </instancedMesh>
    </group>
  )
}
