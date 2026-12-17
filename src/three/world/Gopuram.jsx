import { useMemo } from 'react'
import * as THREE from 'three'
import { ARCH } from '../layout.js'
import { box, merge, tint } from '../utils/common.js'

/**
 * The entrance arch, drawn after a temple gopuram: two pillars, a beam,
 * four stepped tiers with niches, a barrel-vault shala on top and five
 * gold kalasams. Two draw calls (stucco with vertex colours, and gold).
 */
const STUCCO = '#d8c4a0'
const STUCCO_SHADE = '#bba582'
const NICHE = '#4a3326'

function kalasamGeometry() {
  const p = [
    [0.0, 0.0], [0.1, 0.0], [0.11, 0.03], [0.075, 0.06], [0.12, 0.12], [0.13, 0.18],
    [0.1, 0.24], [0.045, 0.28], [0.065, 0.31], [0.07, 0.34], [0.045, 0.38], [0.018, 0.47], [0.0, 0.54],
  ].map(([r, y]) => new THREE.Vector2(r, y))
  return new THREE.LatheGeometry(p, 18)
}

function buildArch() {
  const stucco = []
  const gold = []
  const z0 = ARCH.z

  // pillars
  for (const s of [-1, 1]) {
    const x = s * ARCH.pillarX
    stucco.push(box(1.05, 0.42, 1.2, x, 0.21, z0, STUCCO_SHADE))
    stucco.push(box(ARCH.pillarW, 4.3, ARCH.pillarD, x, 0.42 + 2.15, z0, STUCCO))
    stucco.push(box(1.0, 0.28, 1.15, x, 4.86, z0, STUCCO_SHADE))
    // carved panels on the pillar faces
    for (const dx of [-0.2, 0.2]) {
      stucco.push(box(0.14, 3.4, 0.03, x + dx, 2.55, z0 + ARCH.pillarD / 2 + 0.01, NICHE))
      stucco.push(box(0.14, 3.4, 0.03, x + dx, 2.55, z0 - ARCH.pillarD / 2 - 0.01, NICHE))
    }
    gold.push(box(0.86, 0.06, 1.01, x, 4.69, z0))
    gold.push(box(0.84, 0.05, 0.99, x, 2.2, z0))
    gold.push(box(1.07, 0.04, 1.22, x, 0.43, z0))
  }

  // beam
  const by = ARCH.beamY + ARCH.beamH / 2
  stucco.push(box(ARCH.beamW, ARCH.beamH, ARCH.beamD, 0, by, z0, STUCCO))
  for (let x = -ARCH.beamW / 2 + 0.45; x < ARCH.beamW / 2 - 0.3; x += 0.55) {
    stucco.push(box(0.26, 0.26, 0.03, x, by, z0 + ARCH.beamD / 2 + 0.01, NICHE))
  }
  gold.push(box(ARCH.beamW + 0.02, 0.045, 0.03, 0, ARCH.beamY + 0.04, z0 + ARCH.beamD / 2 + 0.02))
  gold.push(box(ARCH.beamW + 0.02, 0.045, 0.03, 0, ARCH.beamY + ARCH.beamH - 0.04, z0 + ARCH.beamD / 2 + 0.02))

  // tiers
  ARCH.tiers.forEach((t, i) => {
    const bodyH = t.h * 0.84
    stucco.push(box(t.w, bodyH, t.d, 0, t.y0 + bodyH / 2, z0, i % 2 ? STUCCO_SHADE : STUCCO))
    // ledge (cornice) the diyas sit on
    const lh = t.h * 0.16
    stucco.push(box(t.w + 0.24, lh, t.d + 0.24, 0, t.y0 + bodyH + lh / 2, z0, STUCCO))
    gold.push(box(t.w + 0.26, 0.03, 0.03, 0, t.y0 + bodyH + 0.015, z0 + (t.d + 0.24) / 2 + 0.005))
    // niches with little pilasters
    const n = Math.max(3, Math.floor(t.w / 0.62))
    const step = t.w / n
    for (let k = 0; k < n; k++) {
      const x = -t.w / 2 + step * (k + 0.5)
      const nh = bodyH * 0.62
      const ny = t.y0 + bodyH * 0.45
      stucco.push(box(step * 0.44, nh, 0.04, x, ny, z0 + t.d / 2 + 0.005, NICHE))
      stucco.push(box(step * 0.58, 0.08, 0.08, x, ny + nh / 2 + 0.05, z0 + t.d / 2 + 0.03, STUCCO))
      for (const sx of [-1, 1]) stucco.push(box(0.06, nh, 0.07, x + sx * step * 0.27, ny, z0 + t.d / 2 + 0.03, STUCCO_SHADE))
      // back face too, so it reads from inside the compound
      stucco.push(box(step * 0.44, nh, 0.04, x, ny, z0 - t.d / 2 - 0.005, NICHE))
    }
    // corner shalas (small barrel roofs)
    for (const sx of [-1, 1]) {
      const c = new THREE.CylinderGeometry(0.15, 0.15, 0.4, 10, 1, false, -Math.PI / 2, Math.PI)
      c.rotateX(-Math.PI / 2)
      c.translate(sx * (t.w / 2 - 0.05), t.y0 + t.h, z0 + t.d / 2 - 0.05)
      stucco.push(tint(c, STUCCO))
    }
  })

  // the shala roof on top
  {
    const c = new THREE.CylinderGeometry(ARCH.shala.r, ARCH.shala.r, ARCH.shala.len, 22, 1, false, -Math.PI / 2, Math.PI)
    c.rotateX(-Math.PI / 2)
    c.rotateY(Math.PI / 2)
    c.translate(0, ARCH.top, z0)
    stucco.push(tint(c, STUCCO))
    // gable faces: horseshoe (kudu) windows
    for (const sx of [-1, 1]) {
      const ring = new THREE.RingGeometry(0.22, 0.32, 18, 1, 0, Math.PI)
      ring.rotateY(sx * Math.PI / 2)
      ring.translate(sx * (ARCH.shala.len / 2 + 0.002), ARCH.top + 0.05, z0)
      gold.push(ring)
    }
    gold.push(box(ARCH.shala.len + 0.04, 0.05, 0.05, 0, ARCH.top + ARCH.shala.r, z0))
  }

  // kalasams on the ridge
  const kg = kalasamGeometry()
  for (const x of [-1.0, -0.5, 0, 0.5, 1.0]) {
    const g = kg.clone()
    const s = x === 0 ? 1.2 : 1
    g.scale(s, s, s)
    g.translate(x, ARCH.top + ARCH.shala.r - 0.02, z0)
    gold.push(g)
  }

  // gold geometries carry no colour; give them white so merge() agrees
  return {
    stucco: merge(stucco),
    gold: merge(gold.map((g) => (g.index ? g : g))),
  }
}

export default function Gopuram() {
  const { stucco, gold } = useMemo(buildArch, [])
  return (
    <group>
      <mesh geometry={stucco}>
        <meshStandardMaterial vertexColors roughness={0.84} metalness={0} envMapIntensity={0.25} />
      </mesh>
      <mesh geometry={gold}>
        <meshStandardMaterial color="#c9a24b" metalness={1} roughness={0.3} envMapIntensity={1.2} />
      </mesh>
    </group>
  )
}
