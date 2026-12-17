import * as THREE from 'three'

/**
 * Small Verlet cloth — enough for silk drapes that settle under gravity,
 * swing in a breeze and stir when the visitor scrolls past quickly.
 * Particles map 1:1 onto a PlaneGeometry(width, height, segX, segY).
 */
export class Cloth {
  constructor({ width, height, segX, segY, mirror = false }) {
    this.segX = segX
    this.segY = segY
    this.n = (segX + 1) * (segY + 1)
    this.pos = new Float32Array(this.n * 3)
    this.prev = new Float32Array(this.n * 3)
    this.pinned = new Uint8Array(this.n)
    this.pinTarget = new Float32Array(this.n * 3)
    this.attract = [] // [index, x, y, z, stiffness]
    const sx = mirror ? -1 : 1
    for (let iy = 0; iy <= segY; iy++) {
      for (let ix = 0; ix <= segX; ix++) {
        const i = iy * (segX + 1) + ix
        const x = sx * (ix / segX) * width
        const y = -(iy / segY) * height
        this.pos.set([x, y, 0], i * 3)
        this.prev.set([x, y, 0], i * 3)
      }
    }
    // structural + shear constraints
    const c = []
    const id = (ix, iy) => iy * (segX + 1) + ix
    const rest = (a, b) => {
      const dx = this.pos[a * 3] - this.pos[b * 3]
      const dy = this.pos[a * 3 + 1] - this.pos[b * 3 + 1]
      return Math.hypot(dx, dy)
    }
    for (let iy = 0; iy <= segY; iy++) {
      for (let ix = 0; ix <= segX; ix++) {
        const a = id(ix, iy)
        if (ix < segX) c.push(a, id(ix + 1, iy))
        if (iy < segY) c.push(a, id(ix, iy + 1))
        if (ix < segX && iy < segY) c.push(a, id(ix + 1, iy + 1), id(ix + 1, iy), id(ix, iy + 1))
      }
    }
    this.cons = new Uint32Array(c)
    this.rest = new Float32Array(c.length / 2)
    for (let k = 0; k < c.length; k += 2) this.rest[k / 2] = rest(c[k], c[k + 1]) * 0.995
  }

  pin(index, x, y, z) {
    this.pinned[index] = 1
    this.pinTarget.set([x, y, z], index * 3)
    this.pos.set([x, y, z], index * 3)
    this.prev.set([x, y, z], index * 3)
  }

  index(ix, iy) {
    return iy * (this.segX + 1) + ix
  }

  step(dt, { gravity = -3.2, wind = 0, time = 0, iterations = 3, damping = 0.985 } = {}) {
    const { pos, prev, n, pinned } = this
    const dt2 = dt * dt
    for (let i = 0; i < n; i++) {
      if (pinned[i]) continue
      const o = i * 3
      const x = pos[o]
      const y = pos[o + 1]
      const z = pos[o + 2]
      // a slow, uneven breeze pushing in z (towards / away from the guests)
      const gust = wind * (0.55 + 0.45 * Math.sin(time * 1.3 + x * 1.7 + y * 0.9)) + wind * 0.3 * Math.sin(time * 3.1 + y * 3.0)
      pos[o] = x + (x - prev[o]) * damping
      pos[o + 1] = y + (y - prev[o + 1]) * damping + gravity * dt2
      pos[o + 2] = z + (z - prev[o + 2]) * damping + gust * dt2
      prev[o] = x
      prev[o + 1] = y
      prev[o + 2] = z
    }
    const cons = this.cons
    const rest = this.rest
    for (let it = 0; it < iterations; it++) {
      for (let k = 0; k < cons.length; k += 2) {
        const a = cons[k] * 3
        const b = cons[k + 1] * 3
        const dx = pos[b] - pos[a]
        const dy = pos[b + 1] - pos[a + 1]
        const dz = pos[b + 2] - pos[a + 2]
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6
        const diff = (d - rest[k / 2]) / d
        const pa = pinned[cons[k]]
        const pb = pinned[cons[k + 1]]
        if (pa && pb) continue
        const wa = pa ? 0 : pb ? 1 : 0.5
        const wb = pb ? 0 : pa ? 1 : 0.5
        pos[a] += dx * diff * wa
        pos[a + 1] += dy * diff * wa
        pos[a + 2] += dz * diff * wa
        pos[b] -= dx * diff * wb
        pos[b + 1] -= dy * diff * wb
        pos[b + 2] -= dz * diff * wb
      }
      // tie-backs: soft attraction of selected particles to fixed points
      for (const [i, tx, ty, tz, s] of this.attract) {
        const o = i * 3
        pos[o] += (tx - pos[o]) * s
        pos[o + 1] += (ty - pos[o + 1]) * s
        pos[o + 2] += (tz - pos[o + 2]) * s
      }
    }
  }

  write(geometry) {
    const attr = geometry.attributes.position
    attr.array.set(this.pos)
    attr.needsUpdate = true
    geometry.computeVertexNormals()
  }
}

export function clothGeometry(cloth, width, height) {
  const g = new THREE.PlaneGeometry(width, height, cloth.segX, cloth.segY)
  // replace positions with the cloth's (same vertex order: row-major, top first)
  g.attributes.position.array.set(cloth.pos)
  g.computeVertexNormals()
  g.attributes.position.setUsage(THREE.DynamicDrawUsage)
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, -height / 2, 0), Math.max(width, height) * 1.5)
  return g
}
