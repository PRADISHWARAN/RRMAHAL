import * as THREE from 'three'
import { getKolam, curveToPolyline, polylineLength } from '../../lib/kolam.js'
import { FONTS } from './canvasText.js'
import { rng } from './common.js'
import { site } from '../../site.config.js'

/** Procedural textures — everything is drawn at runtime, no image files. */

const cache = new Map()
const memo = (key, fn) => {
  if (!cache.has(key)) cache.set(key, fn())
  return cache.get(key)
}
const canvas2d = (w, h) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}
const tex = (canvas, { srgb = true, repeat = false } = {}) => {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  t.anisotropy = 4
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.needsUpdate = true
  return t
}

/* ───────────────── Entrance kolam: line mask + arc-length in green ───────── */
export const KOLAM_MARGIN = 0.04 // fraction of the texture left empty around the frame

export function kolamRevealTexture(size = 2048) {
  return memo('kolam-' + size, () => {
    const k = getKolam('ground')
    const [c, ctx] = canvas2d(size, size)
    const margin = size * KOLAM_MARGIN
    const sc = (size - margin * 2) / k.width
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = Math.max(5, size * 0.0046)
    const poly = curveToPolyline(k.curves[0], 10)
    const total = polylineLength(poly)
    let acc = 0
    for (let i = 1; i < poly.length; i++) {
      const a = poly[i - 1]
      const b = poly[i]
      const seg = Math.hypot(b[0] - a[0], b[1] - a[1])
      const t = (acc + seg * 0.5) / total
      acc += seg
      ctx.strokeStyle = `rgb(255,${Math.round(t * 255)},0)`
      ctx.beginPath()
      ctx.moveTo(margin + a[0] * sc, margin + a[1] * sc)
      ctx.lineTo(margin + b[0] * sc, margin + b[1] * sc)
      ctx.stroke()
    }
    const t = tex(c, { srgb: false })
    t.generateMipmaps = true
    t.minFilter = THREE.LinearMipmapLinearFilter
    return t
  })
}

/* ───────────────────── Facade: cream stucco, lit windows, the sign ───────── */
const PPM = 78 // pixels per metre on the facade

function arch(ctx, x, y, w, h) {
  // window with a rounded (arched) head; x,y = bottom-left in canvas px
  const r = w / 2
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x, y - h + r)
  ctx.arc(x + r, y - h + r, r, Math.PI, 0)
  ctx.lineTo(x + w, y)
  ctx.closePath()
}

function paintWindows(ctx, emi, list, H) {
  for (const wdw of list) {
    const x = wdw.x * PPM
    const y = (H - wdw.y0) * PPM
    const w = wdw.w * PPM
    const h = (wdw.y1 - wdw.y0) * PPM
    // frame (stucco relief)
    ctx.fillStyle = '#b9a07c'
    arch(ctx, x - 6, y + 6, w + 12, h + 12)
    ctx.fill()
    ctx.fillStyle = '#20140d'
    arch(ctx, x, y, w, h)
    ctx.fill()
    // lit interior
    const g = emi.createLinearGradient(0, y - h, 0, y)
    g.addColorStop(0, wdw.warm ? '#ffd9a0' : '#f3b866')
    g.addColorStop(1, wdw.warm ? '#e08a3a' : '#b86224')
    emi.fillStyle = g
    arch(emi, x, y, w, h)
    emi.fill()
    // mullions
    for (const c of [ctx, emi]) {
      c.strokeStyle = c === ctx ? '#120b07' : '#000'
      c.lineWidth = 5
      c.beginPath()
      c.moveTo(x + w / 2, y)
      c.lineTo(x + w / 2, y - h)
      for (let k = 1; k < 4; k++) {
        c.moveTo(x, y - (h * k) / 4)
        c.lineTo(x + w, y - (h * k) / 4)
      }
      c.stroke()
    }
  }
}

function stucco(ctx, W, H, rand) {
  ctx.fillStyle = '#d9c6a3'
  ctx.fillRect(0, 0, W, H)
  // weathering: soft vertical stains and speckle
  for (let i = 0; i < 140; i++) {
    const x = rand() * W
    const w = 8 + rand() * 60
    const g = ctx.createLinearGradient(0, 0, 0, H)
    g.addColorStop(0, 'rgba(90,60,40,0)')
    g.addColorStop(1, `rgba(90,60,40,${0.04 + rand() * 0.06})`)
    ctx.fillStyle = g
    ctx.fillRect(x, rand() * H * 0.5, w, H)
  }
  const img = ctx.getImageData(0, 0, W, H)
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (rand() - 0.5) * 14
    img.data[i] += n
    img.data[i + 1] += n
    img.data[i + 2] += n
  }
  ctx.putImageData(img, 0, 0)
}

export function facadeTextures() {
  return memo('facade', () => {
    const Wm = 26
    const Hm = 9.6
    const W = Wm * PPM
    const H = Math.round(Hm * PPM)
    const rand = rng(7)
    const [c, ctx] = canvas2d(W, H)
    const [e, emi] = canvas2d(W, H)
    stucco(ctx, W, H, rand)
    emi.fillStyle = '#000'
    emi.fillRect(0, 0, W, H)

    // plinth and floor band
    ctx.fillStyle = '#8f7a5e'
    ctx.fillRect(0, H - 0.5 * PPM, W, 0.5 * PPM)
    ctx.fillStyle = '#c4ae8a'
    for (let x = 1.4; x < Wm; x += 2.8) ctx.fillRect(x * PPM - 10, 0, 20, H) // pilasters

    const win = []
    for (const dx of [4.6, 7.6, 10.6]) for (const s of [-1, 1]) win.push({ x: 13 + s * dx - 0.65, w: 1.3, y0: 1.0, y1: 3.9, warm: rand() > 0.4 })
    for (const dx of [2.6, 5.4, 8.2, 11.0]) for (const s of [-1, 1]) win.push({ x: 13 + s * dx - 0.6, w: 1.2, y0: 6.5, y1: 8.7, warm: rand() > 0.3 })
    paintWindows(ctx, emi, win, Hm)

    // the name board above the door, as on every Tamil Nadu mahal
    const bw = 8.4 * PPM
    const bh = 1.25 * PPM
    const bx = (13 - 4.2) * PPM
    const by = (Hm - 6.35) * PPM
    ctx.fillStyle = '#3d0b0b'
    ctx.fillRect(bx, by, bw, bh)
    ctx.strokeStyle = '#c9a24b'
    ctx.lineWidth = 6
    ctx.strokeRect(bx + 8, by + 8, bw - 16, bh - 16)
    emi.fillStyle = '#000'
    for (const g of [ctx, emi]) {
      g.textAlign = 'center'
      g.textBaseline = 'alphabetic'
      g.fillStyle = g === ctx ? '#e9c771' : '#ffcf73'
      g.font = `500 ${Math.round(0.58 * PPM)}px ${FONTS.display}`
      if ('letterSpacing' in g) g.letterSpacing = `${0.06 * PPM}px`
      g.fillText(site.hall.name.en.toUpperCase(), 13 * PPM, by + bh * 0.62)
      if ('letterSpacing' in g) g.letterSpacing = '0px'
      g.font = `500 ${Math.round(0.26 * PPM)}px ${FONTS.taSerif}`
      g.fillText(site.hall.name.ta, 13 * PPM, by + bh * 0.9)
    }

    const map = tex(c)
    const emissiveMap = tex(e)
    // ShapeGeometry UVs are world metres → map 26 × 9.6 m onto 0..1
    for (const t of [map, emissiveMap]) {
      t.repeat.set(1 / Wm, 1 / Hm)
      t.offset.set(0.5, 0)
    }
    return { map, emissiveMap }
  })
}

/** Long side walls: a repeating bay of two windows. */
export function sideWallTextures() {
  return memo('side', () => {
    const bayM = 3.5
    const Hm = 9.6
    const W = Math.round(bayM * PPM)
    const H = Math.round(Hm * PPM)
    const rand = rng(11)
    const [c, ctx] = canvas2d(W, H)
    const [e, emi] = canvas2d(W, H)
    stucco(ctx, W, H, rand)
    emi.fillStyle = '#000'
    emi.fillRect(0, 0, W, H)
    paintWindows(ctx, emi, [
      { x: 1.15, w: 1.2, y0: 1.2, y1: 3.8, warm: true },
      { x: 1.2, w: 1.1, y0: 6.4, y1: 8.4, warm: false },
    ], Hm)
    const map = tex(c, { repeat: true })
    const emissiveMap = tex(e, { repeat: true })
    return { map, emissiveMap, bay: bayM }
  })
}

/* ────────────────── Silk: maroon body, gold zari border, mango motifs ─────── */
function mango(ctx, x, y, s, rot) {
  // the "mangai" paisley of Kanchipuram silk
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  ctx.scale(s, s)
  ctx.beginPath()
  ctx.moveTo(0, 10)
  ctx.bezierCurveTo(-9, 9, -11, -2, -5, -8)
  ctx.bezierCurveTo(-1, -12, 6, -13, 7, -18)
  ctx.bezierCurveTo(10, -10, 9, 4, 0, 10)
  ctx.fill()
  ctx.restore()
}

export function silkTexture() {
  return memo('silk', () => {
    const W = 512
    const H = 1024
    const rand = rng(3)
    const [c, ctx] = canvas2d(W, H)
    ctx.fillStyle = '#6a1218'
    ctx.fillRect(0, 0, W, H)
    // fine weave
    ctx.globalAlpha = 0.07
    ctx.fillStyle = '#000'
    for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1)
    ctx.fillStyle = '#ffb0a0'
    for (let x = 0; x < W; x += 4) ctx.fillRect(x, 0, 1, H)
    ctx.globalAlpha = 1
    // butta dots on the body
    ctx.fillStyle = '#d6ad55'
    for (let y = 30; y < H * 0.86; y += 46) {
      for (let x = 24 + ((y / 46) % 2) * 23; x < W * 0.8; x += 46) mango(ctx, x, y, 0.55, 0.3)
    }
    // inner (right) border and bottom border in zari
    const bx = W * 0.8
    const byy = H * 0.88
    const g = ctx.createLinearGradient(bx, 0, W, 0)
    g.addColorStop(0, '#a37a2c')
    g.addColorStop(0.5, '#e3c06c')
    g.addColorStop(1, '#a37a2c')
    ctx.fillStyle = g
    ctx.fillRect(bx, 0, W - bx, H)
    ctx.fillRect(0, byy, W, H - byy)
    ctx.fillStyle = '#6a1218'
    ctx.fillRect(bx + 8, 0, 3, byy)
    ctx.fillRect(W - 12, 0, 3, byy)
    ctx.fillRect(0, byy + 8, W, 3)
    ctx.fillStyle = '#7a1b1b'
    for (let y = 30; y < byy - 20; y += 40) mango(ctx, (bx + W) / 2, y, 1.15, 0.0)
    for (let x = 24; x < W; x += 44) mango(ctx, x, (byy + H) / 2 + 6, 1.15, Math.PI / 2)
    void rand
    const t = tex(c)
    return t
  })
}

/* ─────────────────────────── Botanical alpha maps ─────────────────────────── */
export function frondTexture() {
  return memo('frond', () => {
    const W = 128
    const H = 512
    const [c, ctx] = canvas2d(W, H)
    ctx.strokeStyle = '#fff'
    ctx.lineCap = 'round'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(W / 2, 0)
    ctx.lineTo(W / 2, H)
    ctx.stroke()
    ctx.lineWidth = 3
    for (let y = 10; y < H - 6; y += 9) {
      const len = (W / 2 - 4) * Math.sin(Math.PI * Math.min(1, (y / H) * 1.15)) * 0.95
      for (const s of [-1, 1]) {
        ctx.beginPath()
        ctx.moveTo(W / 2, y)
        ctx.quadraticCurveTo(W / 2 + s * len * 0.6, y + 6, W / 2 + s * len, y + 22)
        ctx.stroke()
      }
    }
    return tex(c, { srgb: false })
  })
}

export function bananaLeafTexture() {
  return memo('banana', () => {
    const W = 256
    const H = 1024
    const rand = rng(5)
    const [c, ctx] = canvas2d(W, H)
    // leaf outline
    ctx.beginPath()
    ctx.moveTo(W / 2, 0)
    ctx.bezierCurveTo(W * 1.05, H * 0.15, W * 1.0, H * 0.75, W / 2, H)
    ctx.bezierCurveTo(0, H * 0.75, -W * 0.05, H * 0.15, W / 2, 0)
    const g = ctx.createLinearGradient(0, 0, W, 0)
    g.addColorStop(0, '#2c5419')
    g.addColorStop(0.5, '#5a8a33')
    g.addColorStop(1, '#2c5419')
    ctx.fillStyle = g
    ctx.fill()
    // veins
    ctx.strokeStyle = 'rgba(20,40,10,0.35)'
    ctx.lineWidth = 1
    for (let y = 0; y < H; y += 7) {
      ctx.beginPath()
      ctx.moveTo(W / 2, y)
      ctx.lineTo(0, y + 26)
      ctx.moveTo(W / 2, y)
      ctx.lineTo(W, y + 26)
      ctx.stroke()
    }
    // midrib
    ctx.fillStyle = '#b9c77a'
    ctx.fillRect(W / 2 - 4, 0, 8, H)
    // tears — banana leaves split along their veins
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineWidth = 3
    for (let i = 0; i < 16; i++) {
      const y = H * (0.15 + rand() * 0.8)
      const s = rand() > 0.5 ? 1 : -1
      const depth = W * (0.15 + rand() * 0.3)
      ctx.beginPath()
      ctx.moveTo(W / 2 + s * (W / 2), y + 30)
      ctx.lineTo(W / 2 + s * (W / 2 - depth), y + 30 - depth * 0.5)
      ctx.stroke()
    }
    ctx.globalCompositeOperation = 'source-over'
    return tex(c)
  })
}

/* ─────────────────────────────── Stone & panels ──────────────────────────── */
export function stoneTexture() {
  return memo('stone', () => {
    const S = 512
    const rand = rng(9)
    const [c, ctx] = canvas2d(S, S)
    ctx.fillStyle = '#2a2420'
    ctx.fillRect(0, 0, S, S)
    const n = 4
    const t = S / n
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = 70 + rand() * 26
      ctx.fillStyle = `rgb(${v + 8},${v},${v - 10})`
      ctx.fillRect(i * t + 2, j * t + 2, t - 4, t - 4)
    }
    const img = ctx.getImageData(0, 0, S, S)
    for (let i = 0; i < img.data.length; i += 4) {
      const k = rand()
      const n2 = k > 0.985 ? 40 : (k - 0.5) * 18
      img.data[i] += n2
      img.data[i + 1] += n2
      img.data[i + 2] += n2
    }
    ctx.putImageData(img, 0, 0)
    return tex(c, { repeat: true })
  })
}

/** The stage backdrop: maroon silk panel with a gold-line kolam. */
export function backdropTextures() {
  return memo('backdrop', () => {
    const W = 1024
    const H = 512
    const [c, ctx] = canvas2d(W, H)
    const [e, emi] = canvas2d(W, H)
    const g = ctx.createRadialGradient(W / 2, H * 0.55, 20, W / 2, H * 0.55, W * 0.6)
    g.addColorStop(0, '#5a1015')
    g.addColorStop(1, '#2a0607')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
    emi.fillStyle = '#000'
    emi.fillRect(0, 0, W, H)
    const k = getKolam('loader')
    const size = H * 0.82
    const sc = size / k.width
    const ox = W / 2 - size / 2
    const oy = H / 2 - size / 2 + 6
    for (const cv of k.curves) {
      const poly = curveToPolyline(cv, 8)
      for (const [g2, col, lw] of [[ctx, '#c9a24b', 3], [emi, '#ffcf7a', 3]]) {
        g2.strokeStyle = col
        g2.lineWidth = lw
        g2.beginPath()
        poly.forEach(([x, y], i) => (i ? g2.lineTo(ox + x * sc, oy + y * sc) : g2.moveTo(ox + x * sc, oy + y * sc)))
        g2.stroke()
      }
    }
    for (const [x, y] of k.dots) {
      for (const g2 of [ctx, emi]) {
        g2.fillStyle = g2 === ctx ? '#e6c06a' : '#ffe2a8'
        g2.beginPath()
        g2.arc(ox + x * sc, oy + y * sc, 4, 0, Math.PI * 2)
        g2.fill()
      }
    }
    // border lines
    for (const g2 of [ctx, emi]) {
      g2.strokeStyle = g2 === ctx ? '#a07a32' : '#7a5a20'
      g2.lineWidth = 2
      g2.strokeRect(18, 18, W - 36, H - 36)
      g2.strokeRect(28, 28, W - 56, H - 56)
    }
    return { map: tex(c), emissiveMap: tex(e) }
  })
}

export function stemTexture() {
  return memo('stem', () => {
    const [c, ctx] = canvas2d(64, 256)
    const rand = rng(2)
    for (let x = 0; x < 64; x += 2) {
      const v = rand()
      ctx.fillStyle = v > 0.5 ? '#7d9a45' : '#5f7d33'
      ctx.fillRect(x, 0, 2, 256)
    }
    ctx.fillStyle = 'rgba(200,190,120,0.25)'
    for (let x = 0; x < 64; x += 9) ctx.fillRect(x, 0, 1, 256)
    return tex(c, { repeat: true })
  })
}
