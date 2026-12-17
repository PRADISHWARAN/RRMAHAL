/**
 * Performance tiers. Same look everywhere; the lighter tiers trade
 * post-processing and particle counts for frame rate.
 *
 * Override for testing: ?tier=low | mid | high
 */
export function detectTier() {
  try {
    const q = new URLSearchParams(location.search).get('tier')
    if (q === 'low' || q === 'mid' || q === 'high') return q

    const ua = navigator.userAgent || ''
    const coarse = matchMedia('(pointer: coarse)').matches
    const mobile = coarse || /Android|iPhone|iPad|iPod|Mobile/i.test(ua)
    const cores = navigator.hardwareConcurrency || 4
    const mem = navigator.deviceMemory || 4 // not reported by Safari → 4

    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    if (!gl) return 'low'
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const gpu = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
    gl.getExtension('WEBGL_lose_context')?.loseContext()

    const softwareGpu = /SwiftShader|llvmpipe|Software|Basic Render/i.test(gpu)
    const weakMobileGpu = /Mali-[2-4]|Mali-T|Mali-G(31|51|52|57)\b|Adreno \(TM\) ([2-5]\d\d|60\d|61\d)|PowerVR|SGX/i.test(gpu)
    if (softwareGpu || weakMobileGpu) return 'low'

    if (mobile) {
      if (/iPhone|iPad|iPod/i.test(ua)) return 'mid'
      if (cores <= 4 || mem <= 3) return 'low'
      return 'mid'
    }
    if ((/Intel/i.test(gpu) && !/Iris Xe|Arc/i.test(gpu)) || mem <= 4) return 'mid'
    return 'high'
  } catch {
    return 'low'
  }
}

export const TIERS = {
  high: { dpr: [1, 2], post: true, petals: 560, cloth: [26, 22], clothIters: 4, reflector: true, dust: 420, serial: 1, palms: true, bloomScale: 1 },
  mid: { dpr: [1, 1.5], post: true, petals: 320, cloth: [18, 15], clothIters: 3, reflector: false, dust: 180, serial: 0.8, palms: true, bloomScale: 0.5 },
  low: { dpr: [0.9, 1], post: false, petals: 140, cloth: [12, 10], clothIters: 2, reflector: false, dust: 70, serial: 0.55, palms: true, bloomScale: 0 },
}

export const lowerTier = (t) => (t === 'high' ? 'mid' : 'low')

export const prefersReducedMotion = () => {
  try {
    return matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

export const isTouch = () => {
  try {
    return matchMedia('(pointer: coarse)').matches
  } catch {
    return false
  }
}
