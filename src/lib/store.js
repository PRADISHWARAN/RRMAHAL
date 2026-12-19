import { create } from 'zustand'
import { detectTier } from './perf.js'

/**
 * Reactive UI state (React re-renders on change).
 * Per-frame values live in `rig` below so the 3D loop never triggers React.
 */
const initialLang = (() => {
  try {
    const q = new URLSearchParams(location.search).get('lang')
    if (q === 'ta' || q === 'en') return q
    return localStorage.getItem('rr-lang') || 'en'
  } catch {
    return 'en'
  }
})()

const tier = detectTier()

export const useStore = create((set) => ({
  lang: initialLang,
  setLang: (lang) => {
    try { localStorage.setItem('rr-lang', lang) } catch {}
    document.documentElement.lang = lang
    set({ lang })
  },

  tier: tier || 'low',
  simple: !tier, // static layout when WebGL 2 is unavailable
  setTier: (tier) => set({ tier }),

  // loading / intro
  sceneReady: false,
  galleryReady: false,
  loaded: false, // preloader finished
  setFlag: (k, v) => set({ [k]: v }),

  // overlays
  soundOn: false,
  tourOpen: false,
  tourWanted: false, // portal clicked → transition running
  photoIndex: -1, // expanded film-strip photo
  formOpen: false,
  formDate: null, // 'YYYY-MM-DD'
  openForm: (date = null) => set({ formOpen: true, formDate: date }),
  closeForm: () => set({ formOpen: false }),

  // custom cursor
  cursor: { hover: false, label: '' },
  setCursor: (hover, label = '') => set({ cursor: { hover, label } }),
}))

/** Mutable per-frame data shared between DOM scroll and the WebGL loop. */
export const rig = {
  scrollY: 0,
  velocity: 0, // lenis velocity (px/frame-ish)
  journeyTarget: 0, // camera keyframe position from scroll
  journey: 0, // eased value the camera uses
  spaces: 0, // film strip progress 0..1
  spacesActive: 0, // film strip visibility 0..1
  pointer: { x: 0, y: 0 }, // -1..1
  igniteAt: Infinity, // seconds (clock) when the diyas begin to light
  clock: 0,
  nearestPhoto: 0,
  captions: [], // DOM caption elements for the film strip
  stripLayout: null, // { pw, gap, x0, travel, pxPerUnit }
  portalHover: 0,
  focusPortal: 0, // 0..1 camera push into the portal
}
