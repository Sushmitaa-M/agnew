import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { BuildingAnimationProgress } from '@/animations/buildingTimeline'
import { createBrushedMetalTexture } from '@/components/scene/proceduralTextures'
import { MATERIAL_CONFIG } from '@/components/scene/sceneConfig'

interface BuildingStructureProps {
  progressRef: React.RefObject<BuildingAnimationProgress>
}

interface LeftTierSpec {
  x: number
  z: number
  w: number
  h: number
  d: number
  overhangW: number
  overhangY: number
}

const LEFT_TIERS: LeftTierSpec[] = [
  { x: -8.6, z: -2.6, w: 4.8, h: 12.2, d: 5.4, overhangW: 5.5, overhangY: 8.4 },
  { x: -13.4, z: -2.0, w: 4.4, h: 10.0, d: 5.0, overhangW: 5.1, overhangY: 6.8 },
  { x: -18.0, z: -1.5, w: 4.2, h: 8.2, d: 4.6, overhangW: 4.8, overhangY: 5.6 },
  { x: -22.4, z: -1.1, w: 4.0, h: 6.6, d: 4.2, overhangW: 4.6, overhangY: 4.6 },
  { x: -26.8, z: -0.8, w: 4.0, h: 5.2, d: 3.8, overhangW: 4.5, overhangY: 3.6 },
]

const COLONNADE_PIERS_X = [-24.5, -21.0, -17.5, -14.0, -10.5, -7.0, -3.5, 0.0, 3.4, 6.4, 10.2, 14.0]
const TOWER_FINS_X = [-3.05, -2.15, -1.25, -0.35]

/**
 * Modular architectural volumes recreating the connected campus monument from IMAGE 2:
 * - Multi-layered Central Vertical Tower with coping rims & recessed vertical window fins
 * - 5-tier receding Left Stepped Wings rising cleanly above the colonnade
 * - Continuous horizontal cantilevered gallery deck
 * - Extended Right Wing with elevated skybridge cantilever, open terrace, and anchor monolith
 *   (unwanted diagonal cross-beam & podium completely removed)
 */
export function BuildingStructure({ progressRef }: BuildingStructureProps) {
  const towerRef = useRef<THREE.Group>(null)
  const leftWingRef = useRef<THREE.Group>(null)
  const rightWingRef = useRef<THREE.Group>(null)
  const corridorsRef = useRef<THREE.Group>(null)

  const brushedTex = useMemo(() => createBrushedMetalTexture(), [])

  const brushedMetal = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        ...MATERIAL_CONFIG.brushedMetal,
        roughnessMap: brushedTex,
        bumpMap: brushedTex,
        bumpScale: 0.015,
      }),
    [brushedTex],
  )

  const darkPanel = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        ...MATERIAL_CONFIG.darkPanel,
        roughnessMap: brushedTex,
        bumpMap: brushedTex,
        bumpScale: 0.01,
      }),
    [brushedTex],
  )

  const trimHighlight = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        ...MATERIAL_CONFIG.trimHighlight,
      }),
    [],
  )

  const soffitGlow = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#f5f5f3',
        transparent: true,
        opacity: 0.85,
      }),
    [],
  )
  const soffitGlowRef = useRef(soffitGlow)

  useEffect(() => {
    soffitGlowRef.current = soffitGlow
    return () => {
      brushedTex.dispose()
      brushedMetal.dispose()
      darkPanel.dispose()
      trimHighlight.dispose()
      soffitGlow.dispose()
    }
  }, [brushedTex, brushedMetal, darkPanel, trimHighlight, soffitGlow])

  useFrame(() => {
    const p = progressRef.current
    if (!p) return

    const leftProgress = THREE.MathUtils.smoothstep(p.structure, 0.05, 0.78)
    const towerProgress = THREE.MathUtils.smoothstep(p.structure, 0.12, 0.84)
    const corridorProgress = THREE.MathUtils.smoothstep(p.structure, 0.24, 0.94)
    const rightProgress = THREE.MathUtils.smoothstep(p.structure, 0.3, 1.0)

    if (leftWingRef.current) {
      leftWingRef.current.visible = leftProgress > 0.005
      leftWingRef.current.position.y = THREE.MathUtils.lerp(-12, 0, leftProgress)
    }
    if (towerRef.current) {
      towerRef.current.visible = towerProgress > 0.005
      towerRef.current.position.y = THREE.MathUtils.lerp(-21, 0, towerProgress)
    }
    if (corridorsRef.current) {
      corridorsRef.current.visible = corridorProgress > 0.005
      corridorsRef.current.position.y = THREE.MathUtils.lerp(-8, 0, corridorProgress)
    }
    if (rightWingRef.current) {
      rightWingRef.current.visible = rightProgress > 0.005
      rightWingRef.current.position.y = THREE.MathUtils.lerp(-10, 0, rightProgress)
    }

    soffitGlowRef.current.opacity = 0.22 + p.completion * 0.72
  })

  return (
    <group name="BuildingStructure">
      {/* B. CENTRAL VERTICAL TOWER */}
      <group ref={towerRef} name="CentralTower">
        {/* Primary slender front-left vertical blade */}
        <mesh position={[-2.0, 10.0, -3.2]} material={brushedMetal} castShadow receiveShadow>
          <boxGeometry args={[3.8, 20.0, 5.2]} />
        </mesh>
        <mesh position={[-2.0, 20.06, -3.2]} material={trimHighlight}>
          <boxGeometry args={[3.94, 0.14, 5.34]} />
        </mesh>
        {/* Subtle crown edge illumination strip */}
        <mesh position={[-2.0, 19.9, -0.58]} material={soffitGlow}>
          <boxGeometry args={[3.78, 0.05, 0.06]} />
        </mesh>

        {/* Secondary stepped rear-right tower volume */}
        <mesh position={[1.3, 8.4, -4.8]} material={darkPanel} castShadow receiveShadow>
          <boxGeometry args={[4.2, 16.8, 5.6]} />
        </mesh>
        <mesh position={[1.3, 16.86, -4.8]} material={trimHighlight}>
          <boxGeometry args={[4.34, 0.14, 5.74]} />
        </mesh>

        {/* Flanking left vertical blade */}
        <mesh position={[-5.1, 7.4, -2.6]} material={darkPanel} castShadow receiveShadow>
          <boxGeometry args={[2.4, 14.8, 4.4]} />
        </mesh>
        <mesh position={[-5.1, 14.86, -2.6]} material={trimHighlight}>
          <boxGeometry args={[2.52, 0.12, 4.52]} />
        </mesh>

        {/* Architectural vertical metallic fins framing upper recessed window slots */}
        {TOWER_FINS_X.map((x, idx) => (
          <mesh key={idx} position={[x, 14.8, -0.54]} material={trimHighlight} castShadow>
            <boxGeometry args={[0.24, 9.2, 0.22]} />
          </mesh>
        ))}

        {/* Vertical architectural edge light slits */}
        <mesh position={[-3.92, 10.2, -0.58]} material={soffitGlow}>
          <boxGeometry args={[0.07, 19.2, 0.07]} />
        </mesh>
        <mesh position={[-0.08, 10.2, -0.58]} material={soffitGlow}>
          <boxGeometry args={[0.07, 19.2, 0.07]} />
        </mesh>
        <mesh position={[3.42, 8.6, -2.02]} material={soffitGlow}>
          <boxGeometry args={[0.08, 16.2, 0.08]} />
        </mesh>
      </group>

      {/* F. STEPPED LEFT-SIDE ARCHITECTURAL WINGS */}
      <group ref={leftWingRef} name="LeftWing">
        {LEFT_TIERS.map((tier, idx) => (
          <group key={idx}>
            {/* Recessed dark metallic stepped volume */}
            <mesh
              position={[tier.x, tier.h / 2, tier.z]}
              material={idx % 2 === 0 ? brushedMetal : darkPanel}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[tier.w, tier.h, tier.d]} />
            </mesh>
            {/* Top coping rim catching sky & backlight highlights */}
            <mesh position={[tier.x, tier.h + 0.07, tier.z]} material={trimHighlight}>
              <boxGeometry args={[tier.w + 0.14, 0.14, tier.d + 0.14]} />
            </mesh>
            {/* Projecting horizontal overhang roof slab */}
            <mesh
              position={[tier.x, tier.overhangY, tier.z + 1.05]}
              material={trimHighlight}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[tier.overhangW, 0.42, tier.d + 1.6]} />
            </mesh>
            {/* Under-overhang architectural soffit illumination */}
            <mesh
              position={[tier.x, tier.overhangY - 0.23, tier.z + 1.2]}
              material={soffitGlow}
            >
              <boxGeometry args={[tier.overhangW * 0.88, 0.05, 0.35]} />
            </mesh>
          </group>
        ))}

        {/* Tall structural colonnade piers along the front gallery */}
        {COLONNADE_PIERS_X.map((x, idx) => (
          <mesh
            key={idx}
            position={[x, 2.55, 1.35]}
            material={darkPanel}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.48, 5.1, 0.85]} />
          </mesh>
        ))}
      </group>

      {/* C & D. CONNECTING HORIZONTAL CANTILEVER DECK */}
      <group ref={corridorsRef} name="ConnectingCorridors">
        {/* Continuous horizontal cantilever deck spanning colonnade (x: -18.5 to +19.5) */}
        <mesh position={[0.5, 5.32, 0.45]} material={brushedMetal} castShadow receiveShadow>
          <boxGeometry args={[38.0, 0.65, 5.8]} />
        </mesh>
        {/* Crisp front metallic fascia edge highlight */}
        <mesh position={[0.5, 5.66, 3.35]} material={trimHighlight}>
          <boxGeometry args={[38.1, 0.1, 0.1]} />
        </mesh>
        {/* Continuous recessed soffit illumination under main cantilever */}
        <mesh position={[0.5, 4.98, 2.05]} material={soffitGlow}>
          <boxGeometry args={[36.4, 0.05, 0.36]} />
        </mesh>
      </group>

      {/* E. RIGHT-SIDE ARCHITECTURAL WING (Elevated skybridge + open terrace + anchor monolith) */}
      <group ref={rightWingRef} name="RightWing">
        {/* High horizontal cantilever skybridge framing open terrace gap below */}
        <mesh position={[13.8, 10.6, -1.8]} material={brushedMetal} castShadow receiveShadow>
          <boxGeometry args={[11.6, 1.35, 4.2]} />
        </mesh>
        <mesh position={[13.8, 11.34, -1.7]} material={trimHighlight}>
          <boxGeometry args={[11.8, 0.14, 4.35]} />
        </mesh>
        <mesh position={[13.8, 9.9, -1.0]} material={soffitGlow}>
          <boxGeometry args={[10.8, 0.05, 0.35]} />
        </mesh>

        {/* Recessed rear upper terrace gallery wall behind the open glass pavilion */}
        <mesh position={[13.4, 7.4, -3.9]} material={darkPanel} castShadow receiveShadow>
          <boxGeometry args={[10.2, 3.8, 2.0]} />
        </mesh>

        {/* Tall right-edge anchor monolith */}
        <mesh position={[19.2, 7.2, -1.6]} material={darkPanel} castShadow receiveShadow>
          <boxGeometry args={[3.0, 14.4, 5.8]} />
        </mesh>
        <mesh position={[19.2, 14.47, -1.6]} material={trimHighlight}>
          <boxGeometry args={[3.14, 0.14, 5.94]} />
        </mesh>
        <mesh position={[17.68, 7.2, 1.32]} material={soffitGlow}>
          <boxGeometry args={[0.07, 13.8, 0.07]} />
        </mesh>
      </group>
    </group>
  )
}
