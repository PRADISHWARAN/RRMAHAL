import { useMemo } from 'react'
import * as THREE from 'three'
import { globals, GLSL_FOG, GLSL_NOISE } from '../utils/common.js'

/**
 * Instanced oil-lamp flames. One draw call for hundreds of lamps.
 * Each flame is a camera-facing (upright) quad drawing a teardrop core
 * plus a soft halo, so it glows even on phones with post-processing off.
 * `delay` (s) staggers the lighting; uIgnite is "seconds since lighting began".
 * Distant flames are kept at least ~2 px wide (energy preserved) so the
 * wide closing shot still reads as hundreds of lamps.
 */
export function useFlameMaterial(igniteUniform) {
  return useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        uniforms: {
          uTime: globals.uTime,
          uIgnite: igniteUniform,
          uFogDensity: globals.uFogDensity,
          uViewportH: globals.uViewportH,
          uSize: { value: new THREE.Vector2(0.56, 0.56) },
          uMinPx: { value: 2.6 },
        },
        vertexShader: /* glsl */ `
          attribute vec3 aPos; attribute float aDelay; attribute float aSeed; attribute float aScale;
          uniform float uTime; uniform float uIgnite; uniform vec2 uSize; uniform float uViewportH; uniform float uMinPx;
          varying vec2 vUv; varying float vLife; varying float vSeed; varying float vDepth; varying float vBoost; varying float vFlash;
          void main(){
            vUv = uv; vSeed = aSeed;
            float age = uIgnite - aDelay;
            vLife = clamp(age / 0.45, 0.0, 1.0);
            vFlash = age > 0.0 ? exp(-age * 5.0) : 0.0;
            vec4 center = viewMatrix * vec4(aPos, 1.0);
            vDepth = -center.z;
            // keep a minimum on-screen size for far lamps, preserving brightness
            float px = uSize.x * aScale * projectionMatrix[1][1] * uViewportH * 0.5 / max(vDepth, 0.1);
            float grow = max(1.0, uMinPx / max(px, 0.0001));
            vBoost = 1.0 / (grow * grow);
            // upright billboard: right vector from the view matrix, world up
            vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
            vec3 up = vec3(0.0, 1.0, 0.0);
            vec2 q = position.xy * uSize * aScale * grow;
            vec3 world = aPos + right * q.x + up * q.y;
            gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          varying vec2 vUv; varying float vLife; varying float vSeed; varying float vDepth; varying float vBoost; varying float vFlash;
          ${GLSL_NOISE}
          ${GLSL_FOG}
          void main(){
            if (vLife <= 0.0) discard;
            vec2 p = (vUv - 0.5) * 0.56;               // metres around the wick
            float n = vnoise(vec2(uTime * 7.0 + vSeed * 31.0, vSeed * 7.0));
            float hF = 0.085 * (0.85 + 0.3 * n) * (0.6 + 0.4 * vLife);
            float y = p.y / hF;
            float sway = (sin(uTime * 3.3 + vSeed * 20.0) + 0.6 * sin(uTime * 7.1 + vSeed * 9.0)) * 0.0035 * max(y, 0.0);
            float x = p.x - sway;
            float w = 0.021 * sqrt(clamp(y + 0.08, 0.0, 1.2)) * (1.0 - smoothstep(0.25, 1.0, y));
            float core = (1.0 - smoothstep(w * 0.25, w, abs(x))) * step(-0.08, y) * (1.0 - step(1.0, y));
            float hot = core * (1.0 - smoothstep(0.0, 0.7, y));
            vec3 flame = mix(vec3(1.0, 0.36, 0.06), vec3(1.0, 0.92, 0.72), hot);
            float r = length(p - vec2(0.0, hF * 0.35));
            float halo = exp(-r * 13.0) * 0.42 + exp(-r * 42.0) * 0.6;
            float flick = 0.88 + 0.24 * n;
            vec3 col = flame * core * 3.2 + vec3(1.0, 0.5, 0.18) * halo * flick;
            col *= vLife * (1.0 + vFlash * 1.6);
            gl_FragColor = vec4(col * vBoost * fogAtten(vDepth, 0.55), 1.0);
          }
        `,
      }),
    [igniteUniform]
  )
}

/** Build the instanced quad geometry for a list of { x, y, z, delay, scale }. */
export function buildFlameGeometry(items, seedOffset = 0) {
  const base = new THREE.PlaneGeometry(1, 1)
  const geo = new THREE.InstancedBufferGeometry()
  geo.index = base.index
  geo.attributes.position = base.attributes.position
  geo.attributes.uv = base.attributes.uv
  const n = items.length
  const pos = new Float32Array(n * 3)
  const delay = new Float32Array(n)
  const seed = new Float32Array(n)
  const scale = new Float32Array(n)
  items.forEach((it, i) => {
    // the wick sits a little above the lamp
    pos.set([it.x, it.y + (it.lift ?? 0.045), it.z], i * 3)
    delay[i] = it.delay ?? 0
    seed[i] = ((i * 0.6180339 + seedOffset) % 1 + 1) % 1
    scale[i] = it.scale ?? 1
  })
  geo.setAttribute('aPos', new THREE.InstancedBufferAttribute(pos, 3))
  geo.setAttribute('aDelay', new THREE.InstancedBufferAttribute(delay, 1))
  geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 1))
  geo.setAttribute('aScale', new THREE.InstancedBufferAttribute(scale, 1))
  geo.instanceCount = n
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 500)
  return geo
}

export default function Flames({ items, ignite, seedOffset = 0, renderOrder = 5 }) {
  const mat = useFlameMaterial(ignite)
  const geo = useMemo(() => buildFlameGeometry(items, seedOffset), [items, seedOffset])
  return <mesh geometry={geo} material={mat} frustumCulled={false} renderOrder={renderOrder} />
}
