import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { PORTAL } from '../layout.js'
import { globals, GLSL_NOISE, GLSL_FOG, rng, windowed } from '../utils/common.js'
import { rig, useStore } from '../../lib/store.js'

/**
 * A doorway in the side wall, full of moving gold light. Selecting it
 * pushes the camera in and dissolves into the 360° tour.
 */
const { w: W, h: H } = PORTAL
const R = W / 2
const SPRING = H - R

function archShape(w, h) {
  const r = w / 2
  const s = new THREE.Shape()
  s.moveTo(-r, 0)
  s.lineTo(-r, h - r)
  s.absarc(0, h - r, r, Math.PI, 0, true)
  s.lineTo(r, 0)
  s.closePath()
  return s
}

const hover = { value: 0 }
const opening = { value: 0 }
const presence = { value: 0 }

export default function Portal() {
  const setCursor = useStore((s) => s.setCursor)

  const frameGeo = useMemo(() => {
    const outer = archShape(W + 0.36, H + 0.18)
    outer.holes.push(archShape(W, H))
    return new THREE.ExtrudeGeometry(outer, { depth: 0.18, bevelEnabled: false, curveSegments: 24 })
  }, [])
  const innerGeo = useMemo(() => new THREE.ShapeGeometry(archShape(W, H), 24), [])

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        toneMapped: false,
        uniforms: { uTime: globals.uTime, uHover: hover, uOpen: opening, uPresence: presence, uFogDensity: globals.uFogDensity },
        vertexShader: /* glsl */ `
          varying vec2 vP; varying float vDepth;
          void main(){ vP = position.xy; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform float uHover; uniform float uOpen; uniform float uPresence;
          varying vec2 vP; varying float vDepth;
          ${GLSL_NOISE}
          ${GLSL_FOG}
          const float R = ${R.toFixed(3)}; const float SPRING = ${SPRING.toFixed(3)};
          float edgeDist(vec2 p){
            if (p.y < SPRING) return min(R - abs(p.x), p.y);
            return R - length(p - vec2(0.0, SPRING));
          }
          void main(){
            vec2 c = vec2(0.0, SPRING * 0.72);
            vec2 q = vP - c;
            float r = length(q);
            float a = atan(q.y, q.x);
            float swirl = fbm(vec2(a * 1.6 + uTime * 0.12 + r * 2.4, r * 3.2 - uTime * 0.45));
            float rays = pow(fbm(vec2(a * 6.0, uTime * 0.2)), 2.0);
            float core = exp(-r * (1.9 - uHover * 0.5 - uOpen * 1.2));
            vec3 deep = vec3(0.32, 0.07, 0.03);
            vec3 gold = vec3(1.0, 0.66, 0.28);
            vec3 col = mix(deep, gold, clamp(core * 1.05 + swirl * 0.55, 0.0, 1.0)) * (0.75 + 0.5 * swirl);
            col += vec3(1.0, 0.86, 0.62) * pow(core, 3.0) * (0.7 + uHover * 1.1 + uOpen * 8.0);
            col += gold * rays * core * 0.6;
            float rim = exp(-edgeDist(vP) * 14.0);
            col += gold * rim * 0.9;
            col *= (0.35 + 0.65 * uPresence) * (1.0 + uHover * 0.35);
            gl_FragColor = vec4(col * fogAtten(vDepth, 0.4), 1.0);
          }
        `,
      }),
    []
  )

  // motes drawn into the doorway
  const motes = useMemo(() => {
    const n = 140
    const rand = rng(64)
    const seed = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) seed.set([rand(), rand(), rand()], i * 3)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3))
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      uniforms: { uTime: globals.uTime, uPresence: presence, uHover: hover, uPixelRatio: globals.uPixelRatio },
      vertexShader: /* glsl */ `
        attribute vec3 aSeed; uniform float uTime; uniform float uHover; uniform float uPixelRatio; varying float vA;
        void main(){
          float t = fract(aSeed.x + uTime * (0.07 + aSeed.y * 0.06) * (1.0 + uHover * 1.5));
          float ang = aSeed.z * 6.2831 + t * 3.0;
          float rad = mix(2.4, 0.05, t);
          vec3 p = vec3(cos(ang) * rad, ${(SPRING * 0.72).toFixed(3)} + sin(ang) * rad * 0.8, mix(2.6, 0.02, t));
          vA = sin(t * 3.14159);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(14.0 / -mv.z, 1.0, 5.0) * uPixelRatio;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uPresence; varying float vA;
        void main(){
          float d = length(gl_PointCoord - 0.5) * 2.0;
          gl_FragColor = vec4(vec3(1.0, 0.78, 0.42) * smoothstep(1.0, 0.0, d) * vA * uPresence * 1.4, 1.0);
        }
      `,
    })
    const p = new THREE.Points(g, m)
    p.frustumCulled = false
    return p
  }, [])

  const group = useRef()
  useFrame(() => {
    presence.value = 0.25 + 0.75 * windowed(rig.journey, 5.2, 8.2, 0.6)
    rig.portalHover = hover.value
    if (group.current) group.current.visible = rig.journey > 4.0 && rig.journey < 9.6
  })

  const enter = (e) => {
    if (e.nativeEvent.target.closest('a,button,.photo-ui,.drawer,.tour')) return
    e.stopPropagation()
    if (useStore.getState().tourWanted) return
    if (rig.journey < 5.4 || rig.journey >= 8) return
    gsap.to(opening, { value: 1, duration: 1.2, ease: 'power2.in' })
    useStore.setState({ tourWanted: true })
  }

  return (
    <group ref={group} position={PORTAL.pos} rotation-y={PORTAL.rotY}>
      <mesh geometry={frameGeo} position={[0, -0.0, -0.1]}>
        <meshStandardMaterial color="#c9a24b" metalness={1} roughness={0.28} envMapIntensity={1.2} />
      </mesh>
      <mesh
        geometry={innerGeo}
        material={mat}
        position={[0, 0, 0.02]}
        onPointerOver={(e) => {
          if (rig.journey < 5.4 || rig.journey > 8.6) return
          e.stopPropagation()
          gsap.to(hover, { value: 1, duration: 0.6 })
          setCursor(true, 'enter')
        }}
        onPointerOut={() => {
          gsap.to(hover, { value: 0, duration: 0.6 })
          setCursor(false)
        }}
        onClick={enter}
      />
      <primitive object={motes} />
    </group>
  )
}

export const portalOpening = opening
