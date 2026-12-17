import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** Seeded PRNG (mulberry32) so the world looks the same on every visit. */
export function rng(seed = 1) {
  let s = seed >>> 0
  return () => {
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
/** 0 → 1 → 0 window with soft edges */
export const windowed = (v, a, b, edge = 0.25) => smooth(a, a + edge, v) * (1 - smooth(b - edge, b, v))

/** Uniforms shared by every custom shader (updated once per frame). */
export const globals = {
  uTime: { value: 0 },
  uFogDensity: { value: 0.02 },
  uViewportH: { value: 800 },
  uPixelRatio: { value: 1 },
}

/** GLSL helpers. */
export const GLSL_NOISE = /* glsl */ `
  float hash21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
  float vnoise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    float a = hash21(i), b = hash21(i+vec2(1.0,0.0)), c = hash21(i+vec2(0.0,1.0)), d = hash21(i+vec2(1.0,1.0));
    vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(a,b,u.x), mix(c,d,u.x), u.y);
  }
  float fbm(vec2 p){
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++){ v += a*vnoise(p); p = p*2.03 + 17.1; a *= 0.5; }
    return v;
  }
`
export const GLSL_FOG = /* glsl */ `
  uniform float uFogDensity;
  float fogAtten(float depth, float k){ float d = uFogDensity * k * depth; return exp(-d*d); }
`

/** Add a constant vertex colour to an (indexed) geometry. */
export function tint(geo, color) {
  const c = new THREE.Color(color)
  const n = geo.attributes.position.count
  const arr = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    arr[i * 3] = c.r
    arr[i * 3 + 1] = c.g
    arr[i * 3 + 2] = c.b
  }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3))
  return geo
}

/** Box helper: size + centre + optional colour. */
export function box(w, h, d, x, y, z, color) {
  const g = new THREE.BoxGeometry(w, h, d)
  g.translate(x, y, z)
  return color ? tint(g, color) : g
}

/** Merge a list of geometries (drops uv2/unequal attributes safely). */
export function merge(list) {
  const norm = list.map((g) => {
    const geo = g.index ? g : g // all three primitives are indexed
    if (!geo.attributes.uv) {
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2))
    }
    if (!geo.attributes.color) tint(geo, '#ffffff')
    return geo
  })
  return mergeGeometries(norm, false)
}

/** Catenary-ish sagging curve between two points. */
export function sagCurve(a, b, sag, segments = 24) {
  const pts = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const p = new THREE.Vector3().lerpVectors(a, b, t)
    p.y -= sag * 4 * t * (1 - t)
    pts.push(p)
  }
  return pts
}

/** Sample points every `step` metres along a polyline. */
export function along(points, step) {
  const out = []
  let carry = 0
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]
    const b = points[i]
    const len = a.distanceTo(b)
    let d = carry
    while (d <= len) {
      out.push(new THREE.Vector3().lerpVectors(a, b, d / len))
      d += step
    }
    carry = d - len
  }
  return out
}
