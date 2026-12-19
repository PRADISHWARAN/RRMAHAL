import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { rig } from './store.js'
import { prefersReducedMotion } from './perf.js'
import { J_END } from './journey.js'

gsap.registerPlugin(ScrollTrigger)

/**
 * Scroll → camera journey.
 * Every <section data-j="n"> marks the camera keyframe that is reached
 * when the section's top meets the top of the viewport. Between anchors
 * the journey value is interpolated linearly; the WebGL loop eases it.
 * Each section also gets a CSS variable --p (0..1 progress through it).
 */
let lenis = null
let anchors = [] // [{ y, j }]
let sections = [] // [{ el, top, height }]
let spacesEl = null
let measured = false

export function initScroll() {
  if (lenis || measured) return lenis
  const reduced = prefersReducedMotion()

  if (!reduced) {
    lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.85,
      smoothWheel: true,
      syncTouch: false, // keep native momentum on phones
    })
    lenis.on('scroll', (e) => onScroll(e.scroll, e.velocity))
    gsap.ticker.add((time) => lenis.raf(time * 1000))
    gsap.ticker.lagSmoothing(0)
  } else {
    window.addEventListener('scroll', () => onScroll(window.scrollY, 0), { passive: true })
  }

  const ro = new ResizeObserver(() => measure())
  ro.observe(document.body)
  window.addEventListener('resize', measure)
  measure()
  measured = true
  // handles for debugging / automated checks (?debug)
  if (/[?&]debug\b/.test(location.search)) {
    window.__rig = rig
    window.__lenis = lenis
  }
  return lenis
}

export function measure() {
  const vh = window.innerHeight
  const sy = window.scrollY
  sections = [...document.querySelectorAll('[data-j]')].map((el) => {
    const r = el.getBoundingClientRect()
    return { el, top: r.top + sy, height: r.height, j: parseFloat(el.dataset.j) }
  })
  sections.sort((a, b) => a.top - b.top)
  anchors = sections.map((s) => ({ y: s.top, j: s.j }))
  const maxY = Math.max(1, document.documentElement.scrollHeight - vh)
  anchors.push({ y: maxY, j: J_END })
  spacesEl = sections.find((s) => s.el.id === 'spaces') || null
  ScrollTrigger.refresh()
  onScroll(sy, 0)
}

function journeyAt(y) {
  if (!anchors.length) return 0
  if (y <= anchors[0].y) return anchors[0].j
  for (let i = 0; i < anchors.length - 1; i++) {
    const a = anchors[i]
    const b = anchors[i + 1]
    if (y >= a.y && y <= b.y) {
      const t = b.y === a.y ? 0 : (y - a.y) / (b.y - a.y)
      return a.j + (b.j - a.j) * t
    }
  }
  return anchors[anchors.length - 1].j
}

function onScroll(y, velocity) {
  if (Math.abs(rig.scrollY - y) > window.innerHeight * 1.5) rig.snap = true
  rig.scrollY = y
  rig.velocity = velocity || 0
  rig.journeyTarget = journeyAt(y)
  const vh = window.innerHeight
  for (const s of sections) {
    const span = Math.max(1, s.height - vh)
    const p = Math.min(1, Math.max(0, (y - s.top) / span))
    s.el.style.setProperty('--p', p.toFixed(4))
  }
  if (spacesEl) {
    const span = Math.max(1, spacesEl.height - vh)
    rig.spaces = Math.min(1, Math.max(0, (y - spacesEl.top) / span))
    // visible while the sticky frame covers the screen (with soft edges)
    const enter = (y - (spacesEl.top - vh * 0.35)) / (vh * 0.35)
    const leave = (spacesEl.top + span + vh * 0.35 - y) / (vh * 0.35)
    rig.spacesActive = Math.min(1, Math.max(0, Math.min(enter, leave)))
  }
}

export const getLenis = () => lenis

export function lockScroll() {
  lenis?.stop()
  document.documentElement.classList.add('is-locked')
}

export function unlockScroll() {
  lenis?.start()
  document.documentElement.classList.remove('is-locked')
}

export function scrollToTarget(target, opts = {}) {
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el && typeof target !== 'number') return
  if (lenis) lenis.scrollTo(el ?? target, { duration: 2.2, ...opts })
  else if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'instant' })
  else el.scrollIntoView({ behavior: 'instant' })
}
