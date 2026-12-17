import { useMemo, useRef, useLayoutEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { buildDiyas } from '../layout.js'
import Flames from './Flames.jsx'
import { globals, GLSL_FOG } from '../utils/common.js'
import { rig } from '../../lib/store.js'

/** A shallow clay agal vilakku, turned on a lathe. */
function diyaGeometry() {
  const pts = [
    [0.0, 0.0], [0.045, 0.001], [0.068, 0.012], [0.078, 0.028], [0.076, 0.036],
    [0.068, 0.034], [0.054, 0.025], [0.03, 0.019], [0.0, 0.018],
  ].map(([r, y]) => new THREE.Vector2(r, y))
  const g = new THREE.LatheGeometry(pts, 14)
  g.computeVertexNormals()
  return g
}

export const igniteUniform = { value: -1000 }

export default function Diyas() {
  const items = useMemo(() => buildDiyas(), [])
  const bodies = useRef()

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const s = new THREE.Vector3()
    items.forEach((it, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), (i * 2.39) % (Math.PI * 2))
      const k = 0.9 + ((i * 0.37) % 0.3)
      s.set(k, k, k)
      m.compose(new THREE.Vector3(it.x, it.y, it.z), q, s)
      bodies.current.setMatrixAt(i, m)
    })
    bodies.current.instanceMatrix.needsUpdate = true
    bodies.current.computeBoundingSphere()
  }, [items])

  // light pools on the ground under the floor-level lamps
  const ground = useMemo(() => items.filter((d) => d.ground), [items])
  const pools = useMemo(() => {
    const base = new THREE.PlaneGeometry(1, 1)
    base.rotateX(-Math.PI / 2)
    const geo = new THREE.InstancedBufferGeometry()
    geo.index = base.index
    geo.attributes.position = base.attributes.position
    geo.attributes.uv = base.attributes.uv
    const pos = new Float32Array(ground.length * 3)
    const delay = new Float32Array(ground.length)
    ground.forEach((d, i) => {
      pos.set([d.x, d.y + 0.04, d.z], i * 3)
      delay[i] = d.delay
    })
    geo.setAttribute('aPos', new THREE.InstancedBufferAttribute(pos, 3))
    geo.setAttribute('aDelay', new THREE.InstancedBufferAttribute(delay, 1))
    geo.instanceCount = ground.length
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      uniforms: { uIgnite: igniteUniform, uTime: globals.uTime, uFogDensity: globals.uFogDensity },
      vertexShader: /* glsl */ `
        attribute vec3 aPos; attribute float aDelay; uniform float uIgnite;
        varying vec2 vUv; varying float vLife; varying float vDepth;
        void main(){
          vUv = uv;
          vLife = clamp((uIgnite - aDelay) / 0.6, 0.0, 1.0);
          vec4 mv = viewMatrix * vec4(aPos + position * 1.9, 1.0);
          vDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime; varying vec2 vUv; varying float vLife; varying float vDepth;
        ${GLSL_FOG}
        void main(){
          float r = length(vUv - 0.5) * 2.0;
          float a = pow(max(0.0, 1.0 - r), 2.4) * vLife * (0.92 + 0.08 * sin(uTime * 9.0 + vUv.x * 3.0));
          gl_FragColor = vec4(vec3(1.0, 0.48, 0.16) * a * 0.32 * fogAtten(vDepth, 0.7), 1.0);
        }
      `,
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.frustumCulled = false
    mesh.renderOrder = 3
    return mesh
  }, [ground])

  const geo = useMemo(diyaGeometry, [])

  useFrame((state) => {
    igniteUniform.value = Number.isFinite(rig.igniteAt) ? state.clock.elapsedTime - rig.igniteAt : -1000
  })

  return (
    <group>
      <instancedMesh ref={bodies} args={[geo, undefined, items.length]} frustumCulled={false}>
        <meshStandardMaterial color="#7d3a1c" roughness={0.82} metalness={0} envMapIntensity={0.25} emissive="#3a1206" emissiveIntensity={0.25} />
      </instancedMesh>
      <primitive object={pools} />
      <Flames items={items} ignite={igniteUniform} />
    </group>
  )
}
