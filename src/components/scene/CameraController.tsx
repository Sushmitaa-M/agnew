import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { BuildingAnimationProgress } from '@/animations/buildingTimeline'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface CameraControllerProps {
  active: boolean
  progressRef: React.RefObject<BuildingAnimationProgress>
  scrollProgressRef: React.RefObject<number>
  embedMode?: boolean
}

// Elevated 3/4 lakeside look-at keeping the central tower uncropped;
// shifted slightly left in world space when embedMode=true so the monument frames cleanly on the right
const LOOK_AT_TARGET = new THREE.Vector3(-3.2, 7.6, -2.0)
const CURRENT_LOOK_AT = new THREE.Vector3(-3.2, 7.6, -2.0)

/**
 * Responsive cinematic camera controller recreating IMAGE 2's 3/4 lakeside composition:
 * - Preserves full central tower headroom, stepped left wings, AINTRIX facade, and right glass corridor
 * - Adapts pullback cleanly across 1920x1080, 1440x900, 1280x800, and mobile
 */
export function CameraController({
  active,
  progressRef,
  scrollProgressRef,
  embedMode = false,
}: CameraControllerProps) {
  const { camera, size, pointer, invalidate } = useThree()
  const prefersReducedMotion = useReducedMotion()
  const smoothedPointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (active) {
      invalidate()
    }
  }, [active, invalidate])

  useFrame((_, delta) => {
    const p = progressRef.current
    if (!p) return

    const aspect = size.width / Math.max(size.height, 1)
    const aspectPullback = aspect < 1 ? 20 : aspect < 1.55 ? 6 : aspect < 1.7 ? 2.5 : 0

    const approach = p.cameraApproach
    const scrollT = scrollProgressRef.current ?? 0

    const startX = 27.0 + aspectPullback * 0.45
    const startY = 4.2
    const startZ = 35.0 + aspectPullback * 0.85

    const heroX = 21.5 + aspectPullback * 0.4
    const heroY = 3.4
    const heroZ = 27.5 + aspectPullback * 0.85

    const scrollPushX = scrollT * 2.6
    const scrollPushZ = scrollT * 3.0
    const scrollLiftY = scrollT * 0.6

    if (!prefersReducedMotion) {
      const damp = 1 - Math.exp(-3.5 * delta)
      smoothedPointer.current.x = THREE.MathUtils.lerp(
        smoothedPointer.current.x,
        pointer.x * 0.65,
        damp,
      )
      smoothedPointer.current.y = THREE.MathUtils.lerp(
        smoothedPointer.current.y,
        pointer.y * 0.3,
        damp,
      )
    }

    const baseX = THREE.MathUtils.lerp(startX, heroX, approach) - scrollPushX
    const baseY = THREE.MathUtils.lerp(startY, heroY, approach) + scrollLiftY
    const baseZ = THREE.MathUtils.lerp(startZ, heroZ, approach) - scrollPushZ

    camera.position.set(
      baseX + smoothedPointer.current.x,
      baseY + smoothedPointer.current.y,
      baseZ,
    )

    const heroShiftX = embedMode && aspect >= 1.024 ? -5.2 : 0

    CURRENT_LOOK_AT.set(
      LOOK_AT_TARGET.x + heroShiftX + smoothedPointer.current.x * 0.3,
      LOOK_AT_TARGET.y + scrollT * 0.8,
      LOOK_AT_TARGET.z,
    )
    camera.lookAt(CURRENT_LOOK_AT)
  })

  return null
}
