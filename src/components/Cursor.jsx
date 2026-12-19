import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useStore } from '../lib/store.js'
import { isTouch, prefersReducedMotion } from '../lib/perf.js'

/**
 * A small gold ring that trails the pointer and opens up over anything
 * you can act on. Buttons marked data-magnetic lean towards it.
 * Labels for 3D targets ("ring", "view", "enter") come from the store.
 */
const LABELS = {
  en: { ring: 'Ring', view: 'View', enter: 'Enter', open: 'Open' },
  ta: { ring: 'ஒலி', view: 'காண', enter: 'நுழை', open: 'திற' },
}

export default function Cursor() {
  const ring = useRef()
  const dot = useRef()
  const label = useRef()
  const cursor = useStore((s) => s.cursor)
  const lang = useStore((s) => s.lang)

  useEffect(() => {
    if (isTouch() || prefersReducedMotion()) return
    document.documentElement.classList.add('has-cursor')
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' })
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.08 })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.08 })

    let seen = false
    const move = (e) => {
      if (!seen) {
        seen = true
        ring.current.classList.remove('is-hidden')
        dot.current.classList.remove('is-hidden')
      }
      rx(e.clientX)
      ry(e.clientY)
      dx(e.clientX)
      dy(e.clientY)
    }
    const over = (e) => {
      const el = e.target.closest?.('a, button, select, input, textarea, [data-cursor], [role="button"]')
      ring.current.classList.toggle('is-hover', !!el)
      ring.current.classList.toggle('is-field', !!e.target.closest?.('input, textarea, select'))
    }
    const down = () => ring.current.classList.add('is-down')
    const up = () => ring.current.classList.remove('is-down')
    const leave = () => ring.current.classList.add('is-hidden')
    const enter = () => ring.current.classList.remove('is-hidden')

    // magnetic buttons
    const magnets = new Map()
    const magMove = (e) => {
      const el = e.target.closest?.('[data-magnetic]')
      magnets.forEach((_, m) => {
        if (m !== el) {
          gsap.to(m, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' })
          magnets.delete(m)
        }
      })
      if (!el) return
      const r = el.getBoundingClientRect()
      const mx = e.clientX - (r.left + r.width / 2)
      const my = e.clientY - (r.top + r.height / 2)
      gsap.to(el, { x: mx * 0.28, y: my * 0.32, duration: 0.4, ease: 'power3.out' })
      magnets.set(el, true)
    }

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointermove', magMove, { passive: true })
    document.addEventListener('pointerover', over)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.documentElement.addEventListener('pointerleave', leave)
    document.documentElement.addEventListener('pointerenter', enter)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointermove', magMove)
      document.removeEventListener('pointerover', over)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.documentElement.removeEventListener('pointerleave', leave)
      document.documentElement.removeEventListener('pointerenter', enter)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])

  useEffect(() => {
    if (!ring.current) return
    ring.current.classList.toggle('is-scene', cursor.hover)
    label.current.textContent = cursor.label ? LABELS[lang]?.[cursor.label] || '' : ''
    ring.current.classList.toggle('has-label', !!cursor.label && cursor.hover)
    document.documentElement.classList.toggle('scene-hover', cursor.hover)
  }, [cursor, lang])

  return (
    <div className="cursor" aria-hidden="true">
      <div className="cursor-ring is-hidden" ref={ring}>
        <span ref={label} />
      </div>
      <div className="cursor-dot is-hidden" ref={dot} />
    </div>
  )
}
