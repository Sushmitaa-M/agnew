import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { BuildingAnimationProgress } from '@/animations/buildingTimeline'

interface BuildingFoundationProps {
  progressRef: React.RefObject<BuildingAnimationProgress>
}

interface FootprintBox {
  pos: [number, number, number]
  size: [number, number, number]
}

/**
 * Architectural footprint outlines matching the AINTRIX monument layout:
 * Central tower, main cantilevered facade, left stepped wings, right wing & ramp.
 */
const FOOTPRINT_VOLUMES: FootprintBox[] = [
  // Central tower footprint
  { pos: [-1.4, 0.02, -4.0], size: [8.6, 0.04, 6.2] },
  // Main AINTRIX facade footprint
  { pos: [3.8, 0.02, 0.15], size: [8.6, 0.04, 5.4] },
  // Left stepped campus wings (tiers 1-5)
  { pos: [-8.6, 0.02, -2.6], size: [4.8, 0.04, 5.4] },
  { pos: [-13.4, 0.02, -2.0], size: [4.4, 0.04, 5.0] },
  { pos: [-18.0, 0.02, -1.5], size: [4.2, 0.04, 4.6] },
  { pos: [-22.4, 0.02, -1.1], size: [4.0, 0.04, 4.2] },
  { pos: [-26.8, 0.02, -0.8], size: [4.0, 0.04, 3.8] },
  // Right architectural wing & anchor monolith
  { pos: [13.8, 0.02, -1.8], size: [11.6, 0.04, 4.2] },
  { pos: [19.2, 0.02, -1.6], size: [3.0, 0.04, 5.8] },
]

/**
 * Frame 02: Subtle architectural footprint outlines and ground light traces.
 */
export function BuildingFoundation({ progressRef }: BuildingFoundationProps) {
  const matRef = useRef<THREE.LineBasicMaterial>(null)

  const geometry = useMemo(() => {
    const positions: number[] = []
    for (const box of FOOTPRINT_VOLUMES) {
      const boxGeom = new THREE.BoxGeometry(box.size[0], box.size[1], box.size[2])
      const edges = new THREE.EdgesGeometry(boxGeom)
      const attr = edges.getAttribute('position')
      for (let i = 0; i < attr.count; i++) {
        positions.push(
          attr.getX(i) + box.pos[0],
          attr.getY(i) + box.pos[1],
          attr.getZ(i) + box.pos[2],
        )
      }
      boxGeom.dispose()
      edges.dispose()
    }
    const merged = new THREE.BufferGeometry()
    merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    return merged
  }, [])

  useEffect(() => {
    return () => {
      geometry.dispose()
    }
  }, [geometry])

  useFrame(() => {
    const p = progressRef.current
    if (!p || !matRef.current) return
    matRef.current.opacity = p.foundation * p.sceneReveal * 0.72
  })

  return (
    <group name="BuildingFoundation">
      <lineSegments geometry={geometry}>
        <lineBasicMaterial
          ref={matRef}
          color="#FFFFFF"
          transparent
          opacity={0}
          depthWrite={false}
        />
      </lineSegments>
    </group>
  )
}
