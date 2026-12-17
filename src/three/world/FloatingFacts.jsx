import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { site } from '../../site.config.js'
import { useStore } from '../../lib/store.js'
import { pick } from '../../lib/i18n.js'
import { textTexture, fontsReady, FONTS } from '../utils/canvasText.js'
import { globals, GLSL_FOG, windowed, smooth } from '../utils/common.js'
import { rig } from '../../lib/store.js'

/**
 * Capacity and facilities, written in the air of the hall instead of on
 * cards. Gold numerals catch a slow travelling highlight.
 */
const SPOTS = [
  { p: [-1.7, 3.95, -15.4] },
  { p: [2.3, 3.05, -19.4] },
  { p: [-1.9, 4.05, -23.2] },
  { p: [2.2, 3.15, -26.7] },
]
const LIST_SPOT = { p: [3.5, 2.5, -29.2] }

const _v = new THREE.Vector3()
const _d = new THREE.Vector3()
/** Visible while ahead of the camera: fades in from afar, out as you pass. */
function presence(camera, pos) {
  _v.set(...pos).sub(camera.position)
  const dist = _v.length()
  camera.getWorldDirection(_d)
  const ahead = _v.dot(_d)
  const fadeIn = 1 - smooth(6.8, 9.6, dist)
  const fadeOut = smooth(2.2, 3.8, ahead)
  // and fade as it drifts towards the edge of the frame
  const centred = smooth(0.83, 0.94, ahead / Math.max(dist, 1e-3))
  return fadeIn * fadeOut * centred
}

function makeMaterial(map) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uMap: { value: map },
      uAlpha: { value: 0 },
      uSweep: { value: -1 },
      uTime: globals.uTime,
      uFogDensity: globals.uFogDensity,
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying float vDepth;
      void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; uniform float uAlpha; uniform float uSweep;
      varying vec2 vUv; varying float vDepth;
      ${GLSL_FOG}
      void main(){
        vec4 c = texture2D(uMap, vUv);
        float band = exp(-pow((vUv.x + vUv.y * 0.35 - uSweep) * 5.0, 2.0));
        vec3 col = c.rgb * (1.15 + band * 1.6);
        float a = c.a * uAlpha * fogAtten(vDepth, 0.5);
        if (a < 0.004) discard;
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
      }
    `,
  })
}

async function buildTextures(lang) {
  await fontsReady()
  const ta = lang === 'ta'
  const facts = site.facts.map((f) =>
    textTexture({
      width: 1024,
      height: 512,
      lines: [
        { text: f.value, font: FONTS.display, weight: 300, size: 300, fill: 'gold', y: 318, tracking: -6 },
        ta
          ? { text: pick(f.label, lang), font: FONTS.taSans, weight: 500, size: 40, fill: '#F6F0E4', y: 410 }
          : { text: pick(f.label, lang), font: FONTS.label, weight: 400, size: 56, fill: '#F6F0E4', y: 412, tracking: 1 },
      ],
    }).texture
  )
  const lines = site.facilities.map((x, i) => ({
    text: pick(x, lang),
    font: ta ? FONTS.taSans : FONTS.label,
    weight: ta ? 500 : 400,
    size: ta ? 40 : 52,
    fill: i === 0 ? '#E7C774' : '#F6F0E4',
    y: 84 + i * 96,
  }))
  const list = textTexture({ width: 1024, height: 560, lines }).texture
  return { facts, list }
}

export default function FloatingFacts() {
  const lang = useStore((s) => s.lang)
  const [tex, setTex] = useState(null)
  const meshes = useRef([])
  const listRef = useRef()
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)

  useEffect(() => {
    let alive = true
    buildTextures(lang).then((t) => {
      if (!alive) return
      setTex((old) => {
        old?.facts.forEach((x) => x.dispose())
        old?.list.dispose()
        return t
      })
    })
    return () => {
      alive = false
    }
  }, [lang])

  const mats = useMemo(() => (tex ? tex.facts.map((m) => makeMaterial(m)) : []), [tex])
  const listMat = useMemo(() => (tex ? makeMaterial(tex.list) : null), [tex])

  useFrame((state) => {
    const Jv = rig.journey
    const t = state.clock.elapsedTime
    // only inside the hall, on the way to the stage
    const gate = windowed(Jv, 2.5, 5.7, 0.35)
    const portrait = size.width < size.height
    const kx = portrait ? 0.42 : 1
    const ks = portrait ? 0.62 : 1
    const face = (mesh, p) => {
      // turn most of the way towards the guest, staying upright
      const yaw = Math.atan2(camera.position.x - p[0], camera.position.z - p[2])
      mesh.rotation.y = yaw * 0.85
    }
    mats.forEach((m, i) => {
      m.uniforms.uAlpha.value = gate * presence(camera, SPOTS[i].p)
      m.uniforms.uSweep.value = ((t * 0.18 + i * 0.37) % 1.6) - 0.3
      const mesh = meshes.current[i]
      if (mesh) {
        mesh.position.x = SPOTS[i].p[0] * kx
        mesh.position.y = SPOTS[i].p[1] + (portrait ? 0.55 : 0) + Math.sin(t * 0.6 + i * 1.3) * 0.06
        mesh.scale.setScalar(ks)
        face(mesh, SPOTS[i].p)
      }
    })
    if (listMat) {
      listMat.uniforms.uAlpha.value = gate * presence(camera, LIST_SPOT.p) * 0.95
      listMat.uniforms.uSweep.value = ((t * 0.12) % 1.6) - 0.3
      if (listRef.current) {
        listRef.current.position.x = LIST_SPOT.p[0] * (portrait ? 0.35 : 1)
        listRef.current.scale.setScalar(portrait ? 0.7 : 1)
        face(listRef.current, LIST_SPOT.p)
      }
    }
  })

  if (!tex) return null
  return (
    <group>
      {mats.map((m, i) => (
        <mesh key={i} ref={(el) => (meshes.current[i] = el)} position={SPOTS[i].p} material={m} renderOrder={9}>
          <planeGeometry args={[3.0, 1.5]} />
        </mesh>
      ))}
      {listMat && (
        <mesh ref={listRef} position={LIST_SPOT.p} material={listMat} renderOrder={9}>
          <planeGeometry args={[2.3, 2.3 * (560 / 1024)]} />
        </mesh>
      )}
    </group>
  )
}
