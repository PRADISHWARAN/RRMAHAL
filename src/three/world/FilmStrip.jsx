import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { site } from '../../site.config.js'
import { rig, useStore } from '../../lib/store.js'
import { globals } from '../utils/common.js'

/**
 * "The spaces" — the hall's photos on planes that ride in front of the
 * camera like a strip of film. Scrolling slides the strip sideways; speed
 * bends and ripples the planes. Selecting a photo grows its plane to fill
 * the screen (the WebGL transition); next/previous wipe between photos.
 */
const D = 3.0 // distance in front of the camera

function stripMaterial(map) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uMap: { value: map },
      uTime: globals.uTime,
      uBend: { value: 0 },
      uOffsetX: { value: 0 },
      uHalfW: { value: 1 },
      uScale: { value: new THREE.Vector2(1, 1) },
      uExpand: { value: 0 },
      uRipple: { value: 0 },
      uPlane: { value: new THREE.Vector2(1.5, 1) },
      uImage: { value: new THREE.Vector2(1.5, 1) },
      uHover: { value: 0 },
      uAlpha: { value: 0 },
      uReveal: { value: 1.5 },
    },
    vertexShader: /* glsl */ `
      uniform float uBend; uniform float uTime; uniform float uOffsetX; uniform float uHalfW; uniform vec2 uScale; uniform float uExpand; uniform float uRipple;
      varying vec2 vUv;
      void main(){
        vUv = uv;
        vec3 pos = position;
        vec2 w = pos.xy * uScale;
        float xn = (uOffsetX + w.x) / uHalfW;
        float settle = 1.0 - uExpand;
        float bend = -uBend * xn * xn * 0.42 * settle;
        float wave = sin(xn * 4.0 - uTime * 2.2) * 0.04 * min(abs(uBend), 1.5) * settle;
        float ripple = sin(length(w) * 7.0 - uTime * 7.0) * uRipple * 0.06;
        pos.z += bend + wave + ripple;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; uniform vec2 uPlane; uniform vec2 uImage; uniform float uHover; uniform float uAlpha;
      uniform float uBend; uniform float uReveal; uniform float uTime;
      varying vec2 vUv;
      vec2 cover(vec2 uv, vec2 plane, vec2 img){
        float pr = plane.x / plane.y; float ir = img.x / img.y;
        vec2 s = pr > ir ? vec2(1.0, ir / pr) : vec2(pr / ir, 1.0);
        return (uv - 0.5) * s + 0.5;
      }
      void main(){
        vec2 uv = cover(vUv, uPlane, uImage);
        uv = (uv - 0.5) * (1.0 - 0.07 * uHover) + 0.5;
        float shift = clamp(uBend, -2.0, 2.0) * 0.004;
        vec3 col = vec3(
          texture2D(uMap, uv + vec2(shift, 0.0)).r,
          texture2D(uMap, uv).g,
          texture2D(uMap, uv - vec2(shift, 0.0)).b);
        float v = smoothstep(1.0, 0.25, length((vUv - 0.5) * vec2(1.0, 0.8)));
        col *= mix(0.72, 1.0, v) * 0.92;
        vec2 q = (vUv - 0.5) * vec2(uPlane.x / uPlane.y, 1.0);
        float r = length(q) + sin(atan(q.y, q.x) * 7.0 + uTime * 2.0) * 0.012;
        float mask = 1.0 - smoothstep(uReveal - 0.09, uReveal, r);
        gl_FragColor = vec4(col, uAlpha * mask);
        #include <colorspace_fragment>
      }
    `,
  })
}

export default function FilmStrip() {
  const photos = site.photos
  const textures = useTexture(photos.map((p) => p.src))
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const group = useRef()
  const meshes = useRef([])
  const setCursor = useStore((s) => s.setCursor)

  const mats = useMemo(
    () =>
      textures.map((t) => {
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = 4
        const m = stripMaterial(t)
        const img = t.image
        if (img?.width) m.uniforms.uImage.value.set(img.width, img.height)
        return m
      }),
    [textures]
  )

  // a soft dark veil between the scene and the photos
  const veil = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: { uAlpha: { value: 0 } },
        vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform float uAlpha; varying vec2 vUv;
          void main(){
            float band = 1.0 - smoothstep(0.18, 0.62, abs(vUv.y - 0.47));
            gl_FragColor = vec4(0.051, 0.035, 0.027, min(1., uAlpha * (0.57 + 0.28 * band)));
          }
        `,
      }),
    []
  )
  const veilRef = useRef()

  // per-photo animation state, driven by gsap
  const st = useMemo(() => photos.map(() => ({ expand: 0, hover: 0, ripple: 0, reveal: 1.5, fade: 1 })), [photos])
  const view = useRef({ current: -1 })
  const smooth = useRef({ p: 0, prev: 0, bend: 0 })

  // react to the overlay opening, closing and paging
  useEffect(() => {
    useStore.setState({ galleryReady: true })
    const unsubscribe = useStore.subscribe((s, prev) => {
      if (s.photoIndex === prev.photoIndex) return
      // A second tap can interrupt a wipe. Discard delayed callbacks too.
      st.forEach((item) => {
        gsap.killTweensOf(item)
        item.ripple = 0
        item.hover = 0
        item.reveal = 1.5
      })
      const now = s.photoIndex
      const was = prev.photoIndex
      if (was < 0 && now >= 0) {
        // grow from the strip to full screen
        view.current.current = now
        st.forEach((x, i) => gsap.to(x, { fade: i === now ? 1 : 0, duration: 0.6, ease: 'power2.out' }))
        gsap.to(st[now], { expand: 1, duration: 1.15, ease: 'expo.inOut' })
        gsap.fromTo(st[now], { ripple: 0 }, { ripple: 1, duration: 0.55, ease: 'sine.in', yoyo: true, repeat: 1 })
      } else if (was >= 0 && now >= 0) {
        // page: the new photo wipes in over the old one
        view.current.current = now
        st.forEach((item, i) => {
          if (i !== now && i !== was) {
            item.fade = 0
            item.expand = 0
          }
        })
        const n = st[now]
        n.expand = 1
        n.fade = 1
        gsap.fromTo(n, { reveal: 0 }, { reveal: 1.5, duration: 0.95, ease: 'power3.inOut' })
        gsap.to(st[was], { fade: 0, duration: 0.3, delay: 0.75, onComplete: () => { st[was].expand = 0 } })
      } else if (was >= 0 && now < 0) {
        // shrink back into the strip
        const k = was
        st[k].fade = 1
        gsap.to(st[k], { expand: 0, duration: 1.0, ease: 'expo.inOut' })
        st.forEach((x, i) => {
          if (i !== k) {
            x.expand = 0
            gsap.to(x, { fade: 1, duration: 0.7, delay: 0.35 })
          }
        })
        view.current.current = -1
      }
    })
    return () => {
      unsubscribe()
      useStore.setState({ galleryReady: false })
      st.forEach((item) => gsap.killTweensOf(item))
    }
  }, [st])

  useFrame((state, dt) => {
    const g = group.current
    if (!g) return
    const anyExpanded = st.some((x) => x.expand > 0.001)
    const vis = Math.max(rig.spacesActive, anyExpanded ? 1 : 0)
    g.visible = vis > 0.002
    if (!g.visible) return

    // ride in front of the camera
    g.position.copy(camera.position)
    g.quaternion.copy(camera.quaternion)
    g.translateZ(-D)

    const h = 2 * D * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const w = h * (size.width / size.height)
    const mobile = size.width < size.height
    const pw = mobile ? w * 0.78 : Math.min(w * 0.34, h * 0.63)
    const ph = pw / 1.5
    const gap = w * (mobile ? 0.05 : 0.03)
    const margin = mobile ? (w - pw) / 2 : w * 0.085
    const x0 = -w / 2 + margin + pw / 2
    const travel = Math.max(0, (photos.length - 1) * (pw + gap) - (w - 2 * margin - pw))
    const y = mobile ? -h * 0.01 : 0

    // ease the strip position and measure its speed for the bend
    const sm = smooth.current
    const k = 1 - Math.exp(-dt * 7)
    sm.p += (rig.spaces - sm.p) * k
    const vel = (sm.p - sm.prev) / Math.max(dt, 1 / 120)
    sm.prev = sm.p
    sm.bend += (THREE.MathUtils.clamp(vel * 3.2, -2.2, 2.2) - sm.bend) * (1 - Math.exp(-dt * 5))

    if (veilRef.current) {
      veilRef.current.scale.set(w * 1.05, h * 1.05, 1)
      veil.uniforms.uAlpha.value = anyExpanded ? 1.8 : vis
    }

    const pxPerUnit = size.width / w
    const expanded = Math.max(...st.map((x) => x.expand))
    // Keep the whole image in view, including landscape photos on phones.
    const availableHeight = h * (size.width <= 760 ? 0.57 : 0.75)
    let nearest = 0
    let best = Infinity
    photos.forEach((_, i) => {
      const m = meshes.current[i]
      if (!m) return
      const s = st[i]
      const xs = x0 + i * (pw + gap) - sm.p * travel
      const e = s.expand
      const px = THREE.MathUtils.lerp(xs, 0, e)
      const py = THREE.MathUtils.lerp(y, h * 0.06, e)
      const img = mats[i].uniforms.uImage.value
      const aspect = img.x / img.y
      const fullWidth = Math.min(w, availableHeight * aspect)
      const sw = THREE.MathUtils.lerp(pw, fullWidth, e)
      const sh = THREE.MathUtils.lerp(ph, fullWidth / aspect, e)
      m.position.set(px, py, e * 0.001)
      m.scale.set(sw, sh, 1)
      m.renderOrder = 30 + (view.current.current === i ? 10 : 0) + Math.round(e * 5)
      const u = mats[i].uniforms
      u.uBend.value = sm.bend
      u.uOffsetX.value = px
      u.uHalfW.value = w / 2
      u.uScale.value.set(sw, sh)
      u.uExpand.value = e
      u.uRipple.value = s.ripple
      u.uPlane.value.set(sw, sh)
      u.uHover.value = s.hover
      u.uReveal.value = s.reveal
      u.uAlpha.value = vis * s.fade
      if (Math.abs(xs) < best) {
        best = Math.abs(xs)
        nearest = i
      }

      // keep the DOM caption glued under its plane
      const cap = rig.captions[i]
      if (cap) {
        const sx = (xs - pw / 2 + w / 2) * pxPerUnit
        const sy = (h / 2 - (y - ph / 2)) * pxPerUnit
        cap.style.transform = `translate3d(${sx.toFixed(1)}px, ${(sy + 14).toFixed(1)}px, 0)`
        cap.style.width = `${(pw * pxPerUnit).toFixed(0)}px`
        cap.style.opacity = String(vis * (1 - expanded))
        const visible = vis > 0.5 && sx >= -1 && sx + pw * pxPerUnit <= size.width + 1
        if (cap.tabIndex !== (visible ? 0 : -1)) cap.tabIndex = visible ? 0 : -1
      }
    })
    rig.nearestPhoto = nearest
    if (rig.counterEl) {
      const txt = `${String(nearest + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`
      if (rig.counterEl.textContent !== txt) rig.counterEl.textContent = txt
    }
  })

  return (
    <group ref={group} visible={false}>
      <mesh ref={veilRef} material={veil} position={[0, 0, -0.05]} renderOrder={29} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      {photos.map((p, i) => (
        <mesh
          key={p.src}
          ref={(el) => (meshes.current[i] = el)}
          material={mats[i]}
          frustumCulled={false}
          onPointerOver={(e) => {
            if (e.nativeEvent.target.closest('a,button,.photo-ui,.drawer,.tour')) return
            if (rig.spacesActive < 0.5 || useStore.getState().photoIndex >= 0) return
            e.stopPropagation()
            gsap.to(st[i], { hover: 1, duration: 0.6, ease: 'power3.out' })
            setCursor(true, 'view')
          }}
          onPointerOut={() => {
            gsap.to(st[i], { hover: 0, duration: 0.6, ease: 'power3.out' })
            setCursor(false)
          }}
          onClick={(e) => {
            if (e.nativeEvent.target.closest('a,button,.photo-ui,.drawer,.tour')) return
            if (rig.spacesActive < 0.5 || useStore.getState().photoIndex >= 0) return
            e.stopPropagation()
            useStore.setState({ photoIndex: i })
          }}
        >
          <planeGeometry args={[1, 1, 24, 12]} />
        </mesh>
      ))}
    </group>
  )
}
