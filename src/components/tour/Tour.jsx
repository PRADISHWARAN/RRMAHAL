import { useEffect, useRef, useState } from 'react'
import { Viewer } from '@photo-sphere-viewer/core'
import { VirtualTourPlugin } from '@photo-sphere-viewer/virtual-tour-plugin'
import '@photo-sphere-viewer/core/index.css'
import '@photo-sphere-viewer/virtual-tour-plugin/index.css'
import { site } from '../../site.config.js'
import { useStore } from '../../lib/store.js'
import { pick } from '../../lib/i18n.js'
import FloorPlan from './FloorPlan.jsx'

/**
 * The 360° walk-through: Photo Sphere Viewer + Virtual Tour plugin.
 * Gold chevrons on the floor link the rooms; a numbered room list (the
 * walking order) and a mini floor plan jump anywhere. Panoramas are
 * placeholders in /public/tour — see site.config.js → tour.
 */
const ARROW = `
<svg viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="40" fill="rgba(13,9,7,0.35)" stroke="#C9A24B" stroke-width="2.2"/>
  <circle cx="50" cy="50" r="33" fill="none" stroke="#C9A24B" stroke-width="0.8" opacity="0.6"/>
  <path d="M32 58 L50 38 L68 58" fill="none" stroke="#F1D79A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`

export default function Tour({ onReady, onClose }) {
  const lang = useStore((s) => s.lang)
  const el = useRef()
  const vtRef = useRef()
  const [node, setNode] = useState(site.tour.start)
  const [yaw, setYaw] = useState(0)
  const [dragged, setDragged] = useState(false)
  const [showPlan, setShowPlan] = useState(false)
  const readyRef = useRef(false)

  useEffect(() => {
    const ready = () => {
      if (readyRef.current) return
      readyRef.current = true
      onReady?.()
    }
    const nodes = site.tour.nodes.map((n) => ({
      id: n.id,
      panorama: n.panorama,
      name: pick(n.name, useStore.getState().lang),
      links: n.links.map((l) => ({ nodeId: l.to, position: { yaw: `${l.yaw}deg`, pitch: '-8deg' } })),
    }))

    const viewer = new Viewer({
      container: el.current,
      navbar: false,
      loadingTxt: '',
      defaultZoomLvl: 10,
      mousewheelCtrlKey: false,
      touchmoveTwoFingers: false,
      moveInertia: 0.9,
      plugins: [
        VirtualTourPlugin.withConfig({
          positionMode: 'manual',
          renderMode: '3d',
          nodes,
          startNodeId: site.tour.start,
          preload: true,
          transitionOptions: { showLoader: false, speed: '22rpm', effect: 'fade', rotation: true },
          arrowStyle: {
            element: () => {
              const b = document.createElement('button')
              b.className = 'tour-arrow'
              b.type = 'button'
              b.innerHTML = ARROW
              return b
            },
            size: { width: 70, height: 70 },
          },
          showLinkTooltip: true,
          getLinkTooltip: (_content, link) => {
            const target = site.tour.nodes.find((n) => n.id === link.nodeId)
            return `<span class="tour-tip">${pick(target?.name, useStore.getState().lang)}</span>`
          },
        }),
      ],
    })
    const vt = viewer.getPlugin(VirtualTourPlugin)
    vtRef.current = vt

    vt.addEventListener('node-changed', (e) => setNode(e.node.id))
    let raf = 0
    viewer.addEventListener('position-updated', (e) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setYaw(e.position.yaw))
    })
    viewer.addEventListener('ready', ready, { once: true })
    viewer.addEventListener('panorama-loaded', ready, { once: true })
    viewer.addEventListener('panorama-error', ready, { once: true })
    const fallback = setTimeout(ready, 7000)
    const onDown = () => setDragged(true)
    el.current.addEventListener('pointerdown', onDown, { once: true })
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)

    return () => {
      clearTimeout(fallback)
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKey)
      viewer.destroy()
    }
  }, []) // eslint-disable-line

  const go = (id) => {
    setShowPlan(false)
    vtRef.current?.setCurrentNode(id)
  }
  const c = site.copy.tour
  const current = site.tour.nodes.find((n) => n.id === node)

  return (
    <div className="tour" role="dialog" aria-modal="true" aria-label={pick(site.copy.step.cta, lang)}>
      <div className="tour-viewer" ref={el} />
      <div className="tour-top">
        <p className="tour-room">
          <span className="label">{pick(site.hall.name, lang)}</span>
          <span className="tour-room-name">{pick(current?.name, lang)}</span>
        </p>
        <button type="button" className="tour-leave" onClick={onClose} data-magnetic autoFocus>
          {pick(c.leave, lang)}
        </button>
      </div>
      <nav data-lenis-prevent className="tour-rooms" aria-label={pick(c.rooms, lang)}>
        <p className="label">{pick(c.rooms, lang)}</p>
        <ol>
          {site.tour.nodes.map((n, i) => (
            <li key={n.id}>
              <button type="button" className={n.id === node ? 'is-on' : ''} aria-current={n.id === node ? 'location' : undefined} onClick={() => go(n.id)}>
                <span className="tour-num">{String(i + 1).padStart(2, '0')}</span>
                {pick(n.name, lang)}
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <button type="button" className="plan-toggle" aria-controls="floor-plan" aria-expanded={showPlan} onClick={() => setShowPlan(!showPlan)}>
        {pick(c.plan, lang)} {showPlan ? '−' : '+'}
      </button>
      <div className={`tour-plan ${showPlan ? 'is-visible' : ''}`} id="floor-plan">
        <FloorPlan current={node} yaw={yaw} lang={lang} onGo={go} />
      </div>
      <p className={`tour-hint ${dragged ? 'is-gone' : ''}`}>{pick(c.drag, lang)}</p>
      <p className="tour-note">{pick(c.placeholder, lang)}</p>
    </div>
  )
}
