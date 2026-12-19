import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { KEYS, J_END, PORTAL } from './layout.js'
import { rig } from '../lib/store.js'
import { prefersReducedMotion } from '../lib/perf.js'
import { clamp, smooth } from './utils/common.js'

/**
 * Scroll-driven camera. Position and look-at each follow a centripetal
 * Catmull-Rom spline through the keyframes in layout.js; the journey
 * value comes from scroll (see lib/scroll.js) and is eased here, with a
 * little handheld breathing and pointer parallax on top.
 */
const tmpP = new THREE.Vector3()
const tmpT = new THREE.Vector3()
const portalEye = new THREE.Vector3(PORTAL.pos[0] + 0.9, 1.95, PORTAL.pos[2])
const portalCore = new THREE.Vector3(PORTAL.pos[0] - 0.4, 1.95, PORTAL.pos[2])

const fogAt = (j) => {
  const outsideA = 0.021
  const inside = 0.03
  const end = 0.0085
  if (j < 3) return THREE.MathUtils.lerp(outsideA, inside, smooth(1.8, 3.0, j))
  if (j < 9.6) return inside
  return THREE.MathUtils.lerp(inside, end, smooth(9.6, 12, j))
}

export default function CameraRig() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const scene = useThree((s) => s.scene)
  const look = useRef(new THREE.Vector3(...KEYS[0].t))
  const first = useRef(true)
  const reduced = useMemo(prefersReducedMotion, [])
  const curves = useMemo(
    () => ({
      p: new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.p)), false, 'centripetal'),
      t: new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.t)), false, 'centripetal'),
    }),
    []
  )

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20)
    if (first.current || rig.snap) {
      // arriving mid-page (reload, deep link): no long fly-through
      rig.journey = rig.journeyTarget
    }
    const ease = reduced ? 1 : 1 - Math.exp(-dt * 3.0)
    rig.journey += (rig.journeyTarget - rig.journey) * ease
    const J = clamp(rig.journey, 0, J_END)
    const u = J / J_END
    curves.p.getPoint(u, tmpP)
    curves.t.getPoint(u, tmpT)

    // wide screens: frame the gopuram right of centre so the name owns the left
    const aspect0 = size.width / size.height
    const wide = clamp((aspect0 - 1.05) / 0.6, 0, 1) * (1 - smooth(0.0, 1.6, J))
    tmpP.x += 0.65 * wide
    tmpT.x -= 4.7 * wide
    tmpT.y += 0.65 * wide
    tmpP.z += 1.8 * wide
    // portrait phones: step back and look a little lower so the gopuram sits
    // in the upper half and the name lands on the dark kolam ground
    const tall = clamp((0.95 - aspect0) / 0.4, 0, 1) * (1 - smooth(0.0, 1.3, J))
    tmpP.z += 4.6 * tall
    tmpT.y -= 2.3 * tall

    // the push into the portal when the tour opens
    if (rig.focusPortal > 0) {
      tmpP.lerp(portalEye, rig.focusPortal)
      tmpT.lerp(portalCore, rig.focusPortal)
    }

    const t = state.clock.elapsedTime
    const par = reduced ? 0 : 1
    tmpP.x += (rig.pointer.x * 0.18 + Math.sin(t * 0.31) * 0.035) * par * (1 - rig.focusPortal)
    tmpP.y += (rig.pointer.y * 0.1 + Math.sin(t * 0.47) * 0.025) * par * (1 - rig.focusPortal)

    if (first.current || rig.snap || reduced) {
      rig.snap = false
      camera.position.copy(tmpP)
      look.current.copy(tmpT)
      first.current = false
    } else {
      const k = 1 - Math.exp(-dt * 5.5)
      camera.position.lerp(tmpP, k)
      look.current.lerp(tmpT, k)
    }
    camera.lookAt(look.current)

    // focal length per keyframe; widen for portrait phones
    const seg = Math.min(J_END - 1, Math.floor(J))
    const f = J - seg
    let fov = THREE.MathUtils.lerp(KEYS[seg].fov, KEYS[seg + 1].fov, f * f * (3 - 2 * f))
    const aspect = size.width / size.height
    if (aspect < 1) {
      const k = Math.pow(1 / aspect, 0.55)
      fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * k))
    }
    fov = Math.min(fov, 72)
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }

    if (scene.fog) scene.fog.density = fogAt(J)
  })

  return null
}
