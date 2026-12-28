import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { AintrixCoreStructure } from '@/components/ecosystem/AintrixCoreStructure'
import { EcosystemEnvironment } from '@/components/ecosystem/EcosystemEnvironment'
import { RyzeworksStructure } from '@/components/ecosystem/RyzeworksStructure'
import { ShadowsSphereStructure } from '@/components/ecosystem/ShadowsSphereStructure'
import { RENDERER_CONFIG } from '@/components/scene/sceneConfig'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const LOOK_TARGET = new THREE.Vector3(1.5, 6.8, 0.5)

function EcosystemCamera() {
  const { camera, size, pointer } = useThree()
  const prefersReducedMotion = useReducedMotion()
  const smoothed = useRef({ x: 0, y: 0 })

  useFrame((_, delta) => {
    const aspect = size.width / Math.max(size.height, 1)
    const aspectPull = aspect < 1 ? 28 : aspect < 1.55 ? 8 : aspect < 1.7 ? 3 : 0

    if (!prefersReducedMotion) {
      const damp = 1 - Math.exp(-3.0 * delta)
      smoothed.current.x = THREE.MathUtils.lerp(smoothed.current.x, pointer.x * 0.7, damp)
      smoothed.current.y = THREE.MathUtils.lerp(smoothed.current.y, pointer.y * 0.3, damp)
    }

    // 3/4 left-to-right campus framing matching IMAGE 2:
    // frames RYZEWORKS (left), AINTRIX Tower & Facade (center), SHADOWS SPHERE (right), and waterfront
    camera.position.set(
      -7.5 - aspectPull * 0.12 + smoothed.current.x,
      3.5 + smoothed.current.y,
      38.5 + aspectPull,
    )
    LOOK_TARGET.set(1.4 + smoothed.current.x * 0.3, 6.8, 0.5)
    camera.lookAt(LOOK_TARGET)
  })

  return null
}

/**
 * Complete Second Building Section 3D campus reconstructed from IMAGE 2:
 * Central AINTRIX Headquarters + RYZEWORKS Left Wing + SHADOWS SPHERE Right Wing + Waterfront.
 */
export function EcosystemSceneContent() {
  return (
    <>
      <color attach="background" args={[RENDERER_CONFIG.backgroundColor]} />
      <fog attach="fog" args={[RENDERER_CONFIG.fog.color, 65, 195]} />

      <EcosystemCamera />
      <EcosystemEnvironment />

      <AintrixCoreStructure />
      <RyzeworksStructure />
      <ShadowsSphereStructure />
    </>
  )
}
