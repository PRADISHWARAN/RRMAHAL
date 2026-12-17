import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { STAGE } from '../layout.js'
import { globals, GLSL_FOG, GLSL_NOISE, rng, windowed } from '../utils/common.js'
import { rig } from '../../lib/store.js'

/**
 * Golden god-rays falling onto the mandapam, faked with soft additive
 * cones (cheap on phones) plus dust motes that glint inside the beams.
 */
const SHAFTS = [
  { from: [-2.6, 8.6, -38.5], to: [-1.3, STAGE.h, -32.2], r0: 0.18, r1: 0.85, k: 1.0 },
  { from: [0.4, 9.0, -39.0], to: [0.1, STAGE.h, -31.6], r0: 0.22, r1: 1.05, k: 1.15 },
  { from: [3.0, 8.4, -38.2], to: [1.7, STAGE.h, -32.6], r0: 0.16, r1: 0.75, k: 0.85 },
  { from: [-5.5, 8.8, -36.5], to: [-3.6, STAGE.h, -31.0], r0: 0.14, r1: 0.6, k: 0.6 },
]

const intensity = { value: 0 }

export default function LightShafts({ T }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
        uniforms: { uTime: globals.uTime, uFogDensity: globals.uFogDensity, uIntensity: intensity, uK: { value: 1 } },
        vertexShader: /* glsl */ `
          varying float vV; varying vec3 vN; varying vec3 vView; varying vec3 vW; varying float vDepth;
          void main(){
            vV = uv.y;
            vec4 w = modelMatrix * vec4(position, 1.0);
            vW = w.xyz;
            vN = normalize(mat3(modelMatrix) * normal);
            vView = normalize(cameraPosition - w.xyz);
            vec4 mv = viewMatrix * w;
            vDepth = -mv.z;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform float uIntensity; uniform float uK;
          varying float vV; varying vec3 vN; varying vec3 vView; varying vec3 vW; varying float vDepth;
          ${GLSL_NOISE}
          ${GLSL_FOG}
          void main(){
            float facing = pow(abs(dot(normalize(vN), normalize(vView))), 2.6);
            float along = smoothstep(0.0, 0.45, vV) * (1.0 - smoothstep(0.55, 1.0, vV));
            float n = fbm(vec2(vW.x * 0.7 + uTime * 0.03, vW.y * 0.35 - uTime * 0.08));
            float rays = 0.35 + 0.65 * smoothstep(0.35, 0.8, fbm(vec2((vW.x + vW.z) * 2.2, vV * 1.2 + uTime * 0.02)));
            float a = facing * along * rays * (0.55 + 0.6 * n) * uIntensity * uK;
            vec3 col = vec3(1.0, 0.7, 0.34) * a * 0.22;
            gl_FragColor = vec4(col * fogAtten(vDepth, 0.4), 1.0);
          }
        `,
      }),
    []
  )

  const cones = useMemo(
    () =>
      SHAFTS.map((s) => {
        const from = new THREE.Vector3(...s.from)
        const to = new THREE.Vector3(...s.to)
        const len = from.distanceTo(to)
        const g = new THREE.CylinderGeometry(s.r0, s.r1, len, 24, 1, true)
        g.translate(0, -len / 2, 0) // top at origin
        const m = mat.clone()
        m.uniforms = { ...mat.uniforms, uK: { value: s.k } }
        const mesh = new THREE.Mesh(g, m)
        mesh.position.copy(from)
        // point the cone's −Y axis at the stage
        const dir = to.clone().sub(from).normalize()
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir)
        mesh.renderOrder = 6
        mesh.frustumCulled = false
        return mesh
      }),
    [mat]
  )

  // dust motes
  const dust = useMemo(() => {
    const n = T.dust
    const rand = rng(55)
    const pos = new Float32Array(n * 3)
    const seed = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      pos.set([(rand() - 0.5) * 9, STAGE.h + rand() * 6.5, -38.5 + rand() * 8.5], i * 3)
      seed[i] = rand()
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    const axes = SHAFTS.map((s) => [new THREE.Vector3(...s.from), new THREE.Vector3(...s.to)])
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      uniforms: {
        uTime: globals.uTime,
        uIntensity: intensity,
        uFogDensity: globals.uFogDensity,
        uPixelRatio: globals.uPixelRatio,
        uA: { value: axes.map((a) => a[0]) },
        uB: { value: axes.map((a) => a[1]) },
      },
      vertexShader: /* glsl */ `
        attribute float aSeed; uniform float uTime; uniform float uPixelRatio; uniform vec3 uA[4]; uniform vec3 uB[4];
        varying float vGlint; varying float vDepth;
        float segDist(vec3 p, vec3 a, vec3 b){ vec3 ab = b - a; float t = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0); return length(p - (a + ab * t)) / mix(0.25, 1.4, t); }
        void main(){
          vec3 p = position;
          p.y = 0.7 + mod(position.y - 0.7 - uTime * (0.04 + aSeed * 0.05), 6.5);
          p.x += sin(uTime * 0.3 + aSeed * 30.0) * 0.25;
          p.z += cos(uTime * 0.25 + aSeed * 20.0) * 0.2;
          float inBeam = 0.0;
          for (int i = 0; i < 4; i++) inBeam = max(inBeam, 1.0 - smoothstep(0.6, 1.0, segDist(p, uA[i], uB[i])));
          vGlint = inBeam * (0.5 + 0.5 * sin(uTime * (2.0 + aSeed * 4.0) + aSeed * 50.0));
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(18.0 / vDepth, 1.0, 6.0) * uPixelRatio;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uIntensity; varying float vGlint; varying float vDepth;
        ${GLSL_FOG}
        void main(){
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float a = smoothstep(1.0, 0.0, d) * vGlint * uIntensity;
          gl_FragColor = vec4(vec3(1.0, 0.82, 0.5) * a * 1.4 * fogAtten(vDepth, 0.5), 1.0);
        }
      `,
    })
    const p = new THREE.Points(g, m)
    p.frustumCulled = false
    p.renderOrder = 7
    return p
  }, [T.dust])

  const group = useRef()
  useFrame(() => {
    // the shafts are only worth their cost while the stage is in view
    const v = Math.max(windowed(rig.journey, 2.3, 7.0, 0.6), windowed(rig.journey, 7.6, 10.4, 0.6) * 0.8)
    intensity.value = v
    if (group.current) group.current.visible = v > 0.001
  })

  return (
    <group ref={group}>
      {cones.map((c, i) => (
        <primitive key={i} object={c} />
      ))}
      <primitive object={dust} />
    </group>
  )
}
