import { useMemo } from 'react'
import * as THREE from 'three'
import { globals, GLSL_FOG } from '../utils/common.js'

/**
 * "Serial set" lights — the strings of tiny bulbs every Tamil Nadu
 * mandapam is draped in on a wedding night. Points with a soft core,
 * slow twinkle and an optional falling "rain" chase down the strands.
 */
export function useSerialMaterial({ intensity, size = 0.07, chase = 0, color = '#ffc777' }) {
  return useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        uniforms: {
          uTime: globals.uTime,
          uFogDensity: globals.uFogDensity,
          uViewportH: globals.uViewportH,
          uIntensity: intensity,
          uSize: { value: size },
          uChase: { value: chase },
          uColor: { value: new THREE.Color(color) },
        },
        vertexShader: /* glsl */ `
          attribute float aSeed; attribute float aStrand;
          uniform float uTime; uniform float uSize; uniform float uViewportH; uniform float uChase;
          varying float vB; varying float vDepth; varying float vWarm;
          void main(){
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vDepth = -mv.z;
            gl_Position = projectionMatrix * mv;
            float px = uSize * projectionMatrix[1][1] * uViewportH * 0.5 / max(vDepth, 0.1);
            float s = clamp(px, 2.2, 26.0);
            gl_PointSize = s;
            float tw = 0.7 + 0.3 * sin(uTime * (1.3 + aSeed * 2.7) + aSeed * 40.0);
            float rain = 0.55 + 0.45 * smoothstep(0.6, 1.0, sin(position.y * 2.6 + uTime * 3.2 + aStrand * 1.7));
            vB = mix(tw, tw * rain * 1.25, uChase) * min(1.0, px / s * 1.4 + 0.25);
            vWarm = aSeed;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uIntensity; uniform vec3 uColor;
          varying float vB; varying float vDepth; varying float vWarm;
          ${GLSL_FOG}
          void main(){
            float d = length(gl_PointCoord - 0.5) * 2.0;
            float core = smoothstep(0.45, 0.0, d);
            float halo = pow(max(0.0, 1.0 - d), 3.0) * 0.5;
            vec3 c = mix(uColor, vec3(1.0, 0.95, 0.85), 0.35 * step(0.7, vWarm));
            vec3 col = c * (core * 2.4 + halo) * vB * uIntensity;
            gl_FragColor = vec4(col * fogAtten(vDepth, 0.5), 1.0);
          }
        `,
      }),
    [intensity, size, chase, color]
  )
}

/** points: Float32Array xyz, strands: Float32Array (one id per point) */
export default function SerialLights({ points, strands, intensity, size, chase, color, renderOrder = 4 }) {
  const mat = useSerialMaterial({ intensity, size, chase, color })
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(points, 3))
    const n = points.length / 3
    const seed = new Float32Array(n)
    for (let i = 0; i < n; i++) seed[i] = (Math.sin(i * 12.9898) * 43758.5453) % 1
    for (let i = 0; i < n; i++) seed[i] = Math.abs(seed[i])
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.setAttribute('aStrand', new THREE.BufferAttribute(strands || new Float32Array(n), 1))
    return g
  }, [points, strands])
  return <points geometry={geo} material={mat} frustumCulled={false} renderOrder={renderOrder} />
}
