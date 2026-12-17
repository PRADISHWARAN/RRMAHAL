import * as THREE from 'three'

/**
 * Text rendered by the browser into a canvas, then used as a texture.
 * The browser's own shaper handles Tamil (vowel signs, conjuncts) correctly,
 * which SDF text libraries don't. Lines: [{ text, font, size, fill, y, tracking }]
 */
export const FONTS = {
  display: '"Fraunces Variable", "Fraunces", Georgia, serif',
  label: '"Alegreya Sans SC", "Alegreya Sans", sans-serif',
  body: '"Alegreya Sans", sans-serif',
  taSerif: '"Noto Serif Tamil Variable", "Noto Serif Tamil", serif',
  taSans: '"Noto Sans Tamil Variable", "Noto Sans Tamil", sans-serif',
}

export async function fontsReady() {
  try {
    await Promise.all([
      document.fonts.load(`300 120px ${FONTS.display}`),
      document.fonts.load(`italic 300 120px ${FONTS.display}`),
      document.fonts.load(`400 40px ${FONTS.label}`),
      document.fonts.load(`400 40px ${FONTS.body}`),
      document.fonts.load(`500 60px ${FONTS.taSerif}`, 'மகால்'),
      document.fonts.load(`400 40px ${FONTS.taSans}`, 'மணமேடை'),
    ])
    await document.fonts.ready
  } catch {
    /* fall back to system fonts */
  }
}

const goldFill = (ctx, y0, y1) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1)
  g.addColorStop(0, '#f6dc9c')
  g.addColorStop(0.45, '#d4aa52')
  g.addColorStop(0.7, '#a77a2c')
  g.addColorStop(1, '#e6c06a')
  return g
}

/**
 * Draw stacked lines into a canvas texture.
 * @returns {{ texture: THREE.CanvasTexture, aspect: number }}
 */
export function textTexture({ lines, width = 1024, height = 512, align = 'left', padding = 24 }) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, width, height)
  ctx.textBaseline = 'alphabetic'
  for (const l of lines) {
    ctx.save()
    ctx.font = `${l.style || ''} ${l.weight || 400} ${l.size}px ${l.font}`.trim()
    if ('letterSpacing' in ctx && l.tracking) ctx.letterSpacing = `${l.tracking}px`
    const x = align === 'center' ? width / 2 : align === 'right' ? width - padding : padding
    ctx.textAlign = align
    ctx.fillStyle = l.fill === 'gold' ? goldFill(ctx, l.y - l.size * 0.8, l.y + l.size * 0.1) : l.fill || '#F6F0E4'
    if (l.glow) {
      ctx.shadowColor = l.glow
      ctx.shadowBlur = l.size * 0.25
    }
    ctx.fillText(l.text, x, l.y, width - padding * 2)
    ctx.restore()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return { texture, aspect: width / height, canvas }
}
