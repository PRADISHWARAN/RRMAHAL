import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { globals, rng } from '../utils/common.js'

/**
 * Night sky: a warm maroon horizon (the glow of a town at a wedding),
 * fading to near-black, a field of stars and a waxing crescent —
 * valarpirai, the moon families prefer for a muhurtham.
 */
export default function Sky() {
  const group = useRef()
  const camera = useThree((s) => s.camera)

  const dome = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { uTime: globals.uTime },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
        `,
        fragmentShader: /* glsl */ `
          varying vec3 vDir;
          void main(){
            vec3 d = normalize(vDir);
            float h = d.y;
            vec3 horizon = vec3(0.058, 0.016, 0.011);
            vec3 mid = vec3(0.016, 0.006, 0.005);
            vec3 zenith = vec3(0.004, 0.003, 0.003);
            vec3 col = mix(horizon, mid, smoothstep(-0.02, 0.22, h));
            col = mix(col, zenith, smoothstep(0.2, 0.75, h));
            // warm haze over the hall
            float toward = max(0.0, dot(normalize(vec3(d.x, 0.0, d.z)), vec3(0.0, 0.0, -1.0)));
            col += vec3(0.05, 0.018, 0.008) * pow(toward, 3.0) * (1.0 - smoothstep(0.0, 0.28, h));
            col *= smoothstep(-0.35, 0.0, h) * 0.8 + 0.2;
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }
        `,
      }),
    []
  )

  const stars = useMemo(() => {
    const rand = rng(21)
    const n = 1500
    const pos = new Float32Array(n * 3)
    const seed = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      // upper hemisphere, denser near the zenith
      const u = rand()
      const v = 0.06 + Math.pow(rand(), 0.7) * 0.94
      const th = u * Math.PI * 2
      const r = Math.sqrt(1 - v * v)
      pos.set([Math.cos(th) * r * 180, v * 180, Math.sin(th) * r * 180], i * 3)
      seed[i] = rand()
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      uniforms: { uTime: globals.uTime, uPixelRatio: globals.uPixelRatio },
      vertexShader: /* glsl */ `
        attribute float aSeed; uniform float uTime; uniform float uPixelRatio; varying float vB;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          float tw = 0.65 + 0.35 * sin(uTime * (0.8 + aSeed * 2.4) + aSeed * 60.0);
          vB = (0.25 + 0.75 * pow(aSeed, 3.0)) * tw;
          gl_PointSize = (1.0 + 2.2 * pow(aSeed, 4.0)) * uPixelRatio;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vB;
        void main(){
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(vec3(1.0, 0.93, 0.82) * vB * a, 1.0);
        }
      `,
    })
    return new THREE.Points(g, m)
  }, [])

  const moon = useMemo(() => {
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        void main(){
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          float disc = smoothstep(0.205, 0.195, r);
          float shadow = smoothstep(0.19, 0.2, length(p - vec2(0.085, 0.035)));
          float crescent = disc * shadow;
          float glow = exp(-r * 4.0) * 0.18 * (1.0 - disc);
          vec3 c = vec3(1.0, 0.9, 0.72) * (crescent * 1.6 + glow);
          gl_FragColor = vec4(c, 1.0);
        }
      `,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(17, 17), m)
    mesh.position.set(-62, 62, -132)
    mesh.lookAt(0, 0, 0)
    return mesh
  }, [])

  useFrame(() => {
    // the sky travels with the camera, so it never comes closer
    if (group.current) group.current.position.copy(camera.position)
  })

  return (
    <group ref={group} renderOrder={-10}>
      <mesh material={dome} frustumCulled={false} renderOrder={-10}>
        <sphereGeometry args={[190, 32, 16]} />
      </mesh>
      <primitive object={stars} frustumCulled={false} renderOrder={-9} />
      <primitive object={moon} renderOrder={-8} />
    </group>
  )
}
