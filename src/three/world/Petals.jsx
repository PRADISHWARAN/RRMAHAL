import { useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { J } from '../layout.js'
import { globals, GLSL_FOG, rng, windowed } from '../utils/common.js'
import { rig } from '../../lib/store.js'

/**
 * Jasmine and marigold petals drifting through the hall.
 * Simulated entirely on the GPU in a box that travels with the camera.
 * Depth of field is done per-petal: out-of-focus petals grow into soft
 * bokeh discs and dim, so the effect survives without post-processing.
 */
export default function Petals({ count = 600 }) {
  const camera = useThree((s) => s.camera)

  const { geo, mat } = useMemo(() => {
    const rand = rng(91)
    const base = new THREE.PlaneGeometry(1, 1)
    const g = new THREE.InstancedBufferGeometry()
    g.index = base.index
    g.attributes.position = base.attributes.position
    g.attributes.uv = base.attributes.uv
    const off = new Float32Array(count * 3)
    const r4 = new Float32Array(count * 4)
    const type = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      off.set([rand(), rand(), rand()], i * 3)
      r4.set([rand(), rand(), rand(), rand()], i * 4)
      type[i] = rand() < 0.5 ? 0 : 1 // 0 jasmine, 1 marigold
    }
    g.setAttribute('aOffset', new THREE.InstancedBufferAttribute(off, 3))
    g.setAttribute('aRand', new THREE.InstancedBufferAttribute(r4, 4))
    g.setAttribute('aType', new THREE.InstancedBufferAttribute(type, 1))
    g.instanceCount = count

    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: globals.uTime,
        uFogDensity: globals.uFogDensity,
        uCam: { value: new THREE.Vector3() },
        uBox: { value: new THREE.Vector3(14, 8, 22) },
        uFocus: { value: 4.5 },
        uOpacity: { value: 0 },
        uWind: { value: 0 },
      },
      vertexShader: /* glsl */ `
        attribute vec3 aOffset; attribute vec4 aRand; attribute float aType;
        uniform float uTime; uniform vec3 uCam; uniform vec3 uBox; uniform float uFocus; uniform float uWind;
        varying vec2 vUv; varying float vBlur; varying float vType; varying float vDepth; varying float vShade;
        mat3 rot(vec3 ax, float a){ ax = normalize(ax); float s = sin(a), c = cos(a), oc = 1.0 - c;
          return mat3(oc*ax.x*ax.x + c, oc*ax.x*ax.y + ax.z*s, oc*ax.z*ax.x - ax.y*s,
                      oc*ax.x*ax.y - ax.z*s, oc*ax.y*ax.y + c, oc*ax.y*ax.z + ax.x*s,
                      oc*ax.z*ax.x + ax.y*s, oc*ax.y*ax.z - ax.x*s, oc*ax.z*ax.z + c); }
        void main(){
          vUv = uv; vType = aType;
          float t = uTime;
          vec3 drift = vec3(
            sin(t * 0.31 + aRand.x * 6.28) * 0.7 + uWind * (0.8 + aRand.w * 0.4),
            -t * (0.16 + aRand.y * 0.16),
            cos(t * 0.27 + aRand.z * 6.28) * 0.5);
          vec3 p = aOffset * uBox + drift;
          vec3 rel = mod(p - uCam + uBox * 0.5, uBox) - uBox * 0.5;
          vec3 world = uCam + rel;
          world.y = max(world.y, 0.05);
          vec4 mvc = viewMatrix * vec4(world, 1.0);
          float depth = -mvc.z;
          vDepth = depth;
          float coc = clamp(abs(depth - uFocus) / max(depth, 0.5) * 1.6, 0.0, 1.0);
          vBlur = coc;
          float size = (aType < 0.5 ? 0.024 : 0.04) * (0.75 + aRand.y * 0.6);
          // tumbling petal (in focus) blends into a camera-facing disc (out of focus)
          mat3 R = rot(aRand.xyz - 0.5 + vec3(0.001), t * (0.7 + aRand.w * 1.4) + aRand.x * 9.0);
          vec3 tumble = R * vec3(position.xy * size * vec2(1.0, aType < 0.5 ? 1.8 : 1.25), 0.0);
          vec3 tview = mat3(viewMatrix) * tumble;
          vec3 disc = vec3(position.xy * size * (1.0 + coc * 5.0), 0.0);
          vec3 off = mix(tview, disc, smoothstep(0.15, 0.6, coc));
          vShade = 0.55 + 0.45 * abs((R * vec3(0.0, 0.0, 1.0)).z);
          gl_Position = projectionMatrix * vec4(mvc.xyz + off, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        varying vec2 vUv; varying float vBlur; varying float vType; varying float vDepth; varying float vShade;
        ${GLSL_FOG}
        void main(){
          vec2 p = vUv - 0.5;
          // petal outline: pointed oval (jasmine) or rounded (marigold)
          float r = vType < 0.5 ? length(p * vec2(1.0, 1.0 + p.y * 0.8)) : length(p);
          float edge = mix(0.02, 0.5, vBlur);
          float a = 1.0 - smoothstep(0.5 - edge, 0.5, r * (1.0 + vBlur * 0.2));
          vec3 jas = vec3(0.9, 0.84, 0.72);
          vec3 mar = vec3(0.95, 0.52, 0.10);
          vec3 col = (vType < 0.5 ? jas : mar) * vShade;
          col += vec3(0.35, 0.18, 0.05) * vBlur; // warm bokeh
          float alpha = a * uOpacity * mix(0.95, 0.35, vBlur) * fogAtten(vDepth, 0.7);
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(col, alpha);
          #include <colorspace_fragment>
        }
      `,
    })
    return { geo: g, mat: m }
  }, [count])

  // wind is integrated on the CPU so gusts never make petals jump
  const drift = useMemo(() => ({ x: 0 }), [])
  useFrame((_, dt) => {
    const gust = Math.min(1.5, Math.abs(rig.velocity) * 0.03)
    drift.x += Math.min(dt, 0.05) * (0.12 + gust * 0.6)
    mat.uniforms.uCam.value.copy(camera.position)
    mat.uniforms.uOpacity.value = windowed(rig.journey, J.petals[0], J.petals[1], 0.5)
    mat.uniforms.uWind.value = drift.x
  })

  return <mesh geometry={geo} material={mat} frustumCulled={false} renderOrder={8} />
}
