/**
 * World layout — one place for every position in the scene (metres).
 * The guest walks along −Z: entrance kolam → gopuram arch → hall door →
 * pillared hall → mandapam. Ground is y = 0.
 */
import { getKolam } from '../lib/kolam.js'
import { rng } from './utils/common.js'

export const KOLAM = { center: [0, 0.012, 8.6], size: 7.0 }

export const ARCH = (() => {
  const a = {
    z: 0,
    pillarX: 2.6,
    pillarW: 0.8,
    pillarD: 0.95,
    pillarH: 5.0,
    beamY: 5.0,
    beamH: 0.7,
    beamW: 6.6,
    beamD: 1.6,
    tiers: [],
  }
  let y = a.beamY + a.beamH
  for (let i = 0; i < 4; i++) {
    const w = 6.2 - i * 1.05
    const h = 1.12 - i * 0.08
    const d = 1.3 - i * 0.14
    a.tiers.push({ w, h, d, y0: y })
    y += h
  }
  a.top = y // 9.7
  a.shala = { r: 0.62, len: 2.7, y: y }
  return a
})()

export const FACADE = {
  z: -7,
  width: 26,
  height: 9.6,
  doorW: 4.4,
  doorH: 4.8,
  chajjaY: 4.95, // sunshade ledge between floors
  parapetH: 0.6,
}

export const HALL = {
  zFront: -7,
  zBack: -42,
  halfW: 13,
  ceiling: 7.6,
  pillarX: 5.6,
  pillarZ: [-12, -17, -22, -27],
}

export const STAGE = { center: [0, 0, -33], w: 9, d: 6, h: 0.7, canopyY: 4.6 }

export const PORTAL = { pos: [-12.55, 0, -21], rotY: Math.PI / 2, w: 2.3, h: 3.7 }

/** Camera keyframes. Each section's data-j names the one reached at its top. */
export const KEYS = [
  { p: [0, 1.65, 17.5], t: [0, 3.75, 0], fov: 44 }, // 0  arrival: path, kolam, arch
  { p: [0, 1.75, 6.4], t: [0, 3.55, -1], fov: 46 }, // 1  under the thoranam, bells
  { p: [0, 1.75, -0.6], t: [0, 2.2, -14], fov: 52 }, // 2  through the arch
  { p: [0, 1.8, -10.5], t: [0, 2.4, -33], fov: 40 }, // 3  inside: the mandapam far away
  { p: [1.3, 2.0, -20.5], t: [-0.4, 2.7, -33], fov: 44 }, // 4  facts float past
  { p: [-1.4, 2.25, -26.6], t: [0, 2.6, -33.5], fov: 46 }, // 5  at the stage
  { p: [-7.6, 1.95, -17.0], t: [-12.7, 2.2, -21], fov: 46 }, // 6  the portal across the aisle
  { p: [-10.2, 1.9, -19.0], t: [-12.7, 2.15, -21], fov: 48 }, // 7  at the portal
  { p: [-2.2, 3.4, -12.6], t: [0.5, 2.8, -31], fov: 42 }, // 8  calendar: a quiet long view
  { p: [0, 2.0, -17], t: [0, 2.5, -33], fov: 44 }, // 9  farewell starts inside
  { p: [0, 2.2, -4.8], t: [0, 2.7, -30], fov: 50 }, // 10 backing out of the door
  { p: [0, 3.4, 7.5], t: [0, 3.8, -14], fov: 46 }, // 11 back under the arch
  { p: [11, 9.2, 33], t: [0, 4.6, -11], fov: 38 }, // 12 the whole hall, glowing
]
export const J_END = KEYS.length - 1

/** Journey windows used by several systems. */
export const J = {
  petals: [0.6, 6.3],
  facts: [3.0, 5.4],
  inside: [2.4, 10.2],
  serialOn: [10.0, 11.8],
}

/** Coconut palms (x, z, height, lean) — silhouettes against the sky. */
export const PALMS = [
  [-16.5, 7, 11, 0.3], [-20.5, -2, 12.5, -0.2], [-18.5, -15, 10.5, 0.25], [-24, 13, 13, -0.3],
  [-28, -25, 12, 0.2], [-15.5, 18.5, 9.5, 0.35], [17.5, 4, 12, -0.3], [22, -6, 11, 0.25],
  [19, -18, 12.5, -0.2], [25, 14, 10, 0.3], [29, -26, 13, -0.25], [16, 20, 10.5, -0.35],
  [-8, -48, 12, 0.15], [6, -50, 13, -0.2], [14.5, -46, 11, 0.25], [-30, 2, 11.5, 0.2], [32, -2, 12, -0.15],
]

/**
 * Every diya in the scene: position, the moment it lights (seconds after
 * the preloader), and whether it sits on the ground (gets a light pool).
 */
export function buildDiyas() {
  const rand = rng(17)
  const list = []
  const add = (x, y, z, ground = true, extra = 0) => {
    const origin = [0, 0, 17.5]
    const dist = Math.hypot(x - origin[0], z - origin[2])
    const delay = 0.35 + dist * 0.21 + y * 0.16 + extra + rand() * 0.22
    list.push({ x, y, z, delay, ground })
  }

  // 1. a diya on every dot of the entrance kolam
  const k = getKolam('ground')
  const s = KOLAM.size / k.width
  for (const [u, v] of k.dots) {
    add(KOLAM.center[0] + (u - k.width / 2) * s, 0.0, KOLAM.center[2] + (v - k.width / 2) * s, true)
  }

  // 2. two rows lining the path to the arch
  for (const x of [-4.55, -3.95, 3.95, 4.55]) {
    for (let z = 16.6; z >= 1.6; z -= 0.72) add(x, 0, z, true)
  }

  // 3. the ledges of the gopuram, tier by tier
  {
    const zFrontBeam = ARCH.z + ARCH.beamD / 2 - 0.07
    const yBeam = ARCH.beamY + ARCH.beamH
    for (let x = -ARCH.beamW / 2 + 0.2; x <= ARCH.beamW / 2 - 0.2 + 1e-6; x += 0.42) add(x, yBeam, zFrontBeam, false)
    ARCH.tiers.forEach((t, i) => {
      const ledgeD = t.d + 0.24
      const z = ARCH.z + ledgeD / 2 - 0.08
      const y = t.y0 + t.h
      if (i === ARCH.tiers.length - 1) return // the top carries the shala roof
      for (let x = -t.w / 2 + 0.36; x <= t.w / 2 - 0.36 + 1e-6; x += 0.42) add(x, y, z, false)
    })
  }

  // 4. the hall facade: sunshade ledge, parapet, door steps
  {
    const zc = FACADE.z + 0.5
    for (let x = -12.6; x <= 12.6 + 1e-6; x += 0.6) add(x, FACADE.chajjaY + 0.08, zc, false)
    const zp = FACADE.z + 0.25
    for (let x = -12.7; x <= 12.7 + 1e-6; x += 0.65) add(x, FACADE.height + FACADE.parapetH, zp, false)
    for (let x = -2.0; x <= 2.0 + 1e-6; x += 0.5) {
      add(x, 0.15, FACADE.z + 0.72, true)
      add(x, 0.3, FACADE.z + 0.32, true)
    }
  }

  // 5. along the front edge of the stage (already lit when you arrive)
  for (let x = -4.1; x <= 4.1 + 1e-6; x += 0.45) {
    list.push({ x, y: STAGE.h, z: STAGE.center[2] + STAGE.d / 2 - 0.12, delay: 0.5 + rand() * 0.5, ground: false })
  }

  return list
}
