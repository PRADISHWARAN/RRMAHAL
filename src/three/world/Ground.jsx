import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { KOLAM, FACADE } from '../layout.js'
import { globals, GLSL_FOG } from '../utils/common.js'
import { kolamRevealTexture, stoneTexture, KOLAM_MARGIN } from '../utils/textures.js'
import { rig } from '../../lib/store.js'

/**
 * Earth, a granite forecourt, and the entrance kolam — chalked in light.
 * The kolam texture stores arc length in its green channel, so the line
 * can draw itself from start to finish as the lamps around it are lit.
 */
export default function Ground() {
  const stone = useMemo(() => {
    const t = stoneTexture()
    t.repeat.set(12 / 2.4, 27 / 2.4)
    return t
  }, [])

  const kolamMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        uniforms: {
          uMap: { value: kolamRevealTexture(2048) },
          uProgress: { value: 0 },
          uTime: globals.uTime,
          uFogDensity: globals.uFogDensity,
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv; varying float vDepth;
          void main(){
            vUv = uv;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vDepth = -mv.z;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform sampler2D uMap; uniform float uProgress; uniform float uTime;
          varying vec2 vUv; varying float vDepth;
          ${GLSL_FOG}
          void main(){
            vec4 k = texture2D(uMap, vUv);
            float mask = k.a;
            float t = k.g;
            float drawn = smoothstep(t - 0.004, t, uProgress);
            float tip = exp(-abs(uProgress - t) * 140.0) * step(t, uProgress + 0.01);
            vec3 chalk = vec3(0.95, 0.80, 0.55);
            vec3 col = chalk * (0.55 + 0.1 * sin(uTime * 2.0 + t * 40.0)) + vec3(1.0, 0.7, 0.35) * tip * 3.0;
            float a = mask * (drawn * 0.85 + tip);
            gl_FragColor = vec4(col * fogAtten(vDepth, 0.8), a);
          }
        `,
      }),
    []
  )

  useFrame((state) => {
    // the kolam begins once the first lamps are burning
    const age = state.clock.elapsedTime - rig.igniteAt - 0.8
    kolamMat.uniforms.uProgress.value = age > 0 ? Math.min(1.02, age / 4.2) : 0
  })

  const kolamPlane = KOLAM.size / (1 - KOLAM_MARGIN * 2)

  return (
    <group>
      {/* the earth */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow={false}>
        <planeGeometry args={[420, 420]} />
        <meshStandardMaterial color="#120b08" roughness={1} metalness={0} envMapIntensity={0.05} />
      </mesh>
      {/* granite forecourt from the gate to the door */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, (FACADE.z + 19.5) / 2]}>
        <planeGeometry args={[12, 19.5 - FACADE.z]} />
        <meshStandardMaterial map={stone} color="#b8aa98" roughness={0.78} metalness={0.05} envMapIntensity={0.18} />
      </mesh>
      {/* the kolam */}
      <mesh rotation-x={-Math.PI / 2} position={[KOLAM.center[0], 0.03, KOLAM.center[2]]} material={kolamMat} renderOrder={2}>
        <planeGeometry args={[kolamPlane, kolamPlane]} />
      </mesh>
    </group>
  )
}
