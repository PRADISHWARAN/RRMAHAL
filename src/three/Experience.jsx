import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'
import { useStore } from '../lib/store.js'
import { TIERS, lowerTier } from '../lib/perf.js'
import { KEYS } from './layout.js'
import Scene from './Scene.jsx'

/**
 * The fixed WebGL layer behind the page. Pointer events are read from the
 * whole document (eventSource), so 3D objects stay interactive under the
 * DOM copy. The loop pauses while the 360° tour has the GPU.
 */
function Effects({ tier }) {
  const T = TIERS[tier]
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom mipmapBlur intensity={tier === 'high' ? 1.05 : 0.85} luminanceThreshold={0.78} luminanceSmoothing={0.22} radius={0.72} resolutionScale={T.bloomScale} />
      <Vignette offset={0.24} darkness={0.72} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  )
}

export default function Experience() {
  const tier = useStore((s) => s.tier)
  const paused = useStore((s) => s.tourOpen || s.formOpen)
  const T = TIERS[tier]

  return (
    <div className="webgl" aria-hidden="true">
      <Canvas
        dpr={T.dpr}
        frameloop={paused ? 'never' : 'always'}
        gl={{ antialias: tier === 'high' && !T.post, powerPreference: 'high-performance', alpha: false, stencil: false }}
        camera={{ fov: KEYS[0].fov, near: 0.15, far: 420, position: KEYS[0].p }}
        eventSource={document.getElementById('root')}
        eventPrefix="client"
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', () => useStore.setState({ simple: true }), { once: true })
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.0
        }}
      >
        <PerformanceMonitor
          flipflops={2}
          onDecline={() => {
            const s = useStore.getState()
            if (s.loaded && s.tier !== 'low') s.setTier(lowerTier(s.tier))
          }}
        />
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
        {T.post && <Effects tier={tier} />}
      </Canvas>
    </div>
  )
}
