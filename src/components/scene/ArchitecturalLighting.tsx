import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { BuildingAnimationProgress } from '@/animations/buildingTimeline'
import { LIGHTING_CONFIG } from '@/components/scene/sceneConfig'

interface ArchitecturalLightingProps {
  progressRef: React.RefObject<BuildingAnimationProgress>
}

/**
 * Monochrome architectural lighting rig driven by `LIGHTING_CONFIG`:
 * - Grazing key directional light with tight shadow frustum
 * - Front-right fill directional light revealing gunmetal surface detail
 * - Back-rim SpotLight sculpting tower & wing silhouettes without foreground pavement glare
 * - Controlled architectural uplights along tower, facade, and wings
 */
export function ArchitecturalLighting({ progressRef }: ArchitecturalLightingProps) {
  const keyLightRef = useRef<THREE.DirectionalLight>(null)
  const fillLightRef = useRef<THREE.DirectionalLight>(null)
  const backSpotRef = useRef<THREE.SpotLight>(null)
  const towerUplightRef = useRef<THREE.PointLight>(null)
  const facadeLightRef = useRef<THREE.PointLight>(null)
  const leftMidUplightRef = useRef<THREE.PointLight>(null)
  const leftFarUplightRef = useRef<THREE.PointLight>(null)
  const rightUplightRef = useRef<THREE.PointLight>(null)

  const spotTarget = useMemo(() => {
    const obj = new THREE.Object3D()
    obj.position.set(...LIGHTING_CONFIG.backRimSpot.target)
    return obj
  }, [])

  useEffect(() => {
    if (backSpotRef.current) {
      backSpotRef.current.target = spotTarget
    }
  }, [spotTarget])

  useFrame(() => {
    const p = progressRef.current
    if (!p) return

    const baseReveal = p.sceneReveal
    const archGlow = 0.25 + p.completion * 0.75

    if (keyLightRef.current) {
      keyLightRef.current.intensity = LIGHTING_CONFIG.keyDirectional.intensity * baseReveal
    }
    if (fillLightRef.current) {
      fillLightRef.current.intensity = LIGHTING_CONFIG.frontRightFill.intensity * baseReveal
    }
    if (backSpotRef.current) {
      backSpotRef.current.intensity =
        LIGHTING_CONFIG.backRimSpot.intensity * archGlow * baseReveal
    }
    if (towerUplightRef.current) {
      towerUplightRef.current.intensity =
        LIGHTING_CONFIG.uplights.tower.intensity * archGlow * baseReveal
    }
    if (facadeLightRef.current) {
      facadeLightRef.current.intensity =
        LIGHTING_CONFIG.uplights.facade.intensity * archGlow * baseReveal
    }
    if (leftMidUplightRef.current) {
      leftMidUplightRef.current.intensity =
        LIGHTING_CONFIG.uplights.leftMid.intensity * archGlow * baseReveal
    }
    if (leftFarUplightRef.current) {
      leftFarUplightRef.current.intensity =
        LIGHTING_CONFIG.uplights.leftFar.intensity * archGlow * baseReveal
    }
    if (rightUplightRef.current) {
      rightUplightRef.current.intensity =
        LIGHTING_CONFIG.uplights.rightCorridor.intensity * archGlow * baseReveal
    }
  })

  return (
    <group name="ArchitecturalLighting">
      <primitive object={spotTarget} />

      <hemisphereLight
        args={[
          LIGHTING_CONFIG.hemisphere.skyColor,
          LIGHTING_CONFIG.hemisphere.groundColor,
          LIGHTING_CONFIG.hemisphere.intensity,
        ]}
      />

      {/* Primary grazing key directional light */}
      <directionalLight
        ref={keyLightRef}
        position={LIGHTING_CONFIG.keyDirectional.position}
        intensity={LIGHTING_CONFIG.keyDirectional.intensity}
        color={LIGHTING_CONFIG.keyDirectional.color}
        castShadow
        shadow-mapSize-width={LIGHTING_CONFIG.keyDirectional.shadowMapSize}
        shadow-mapSize-height={LIGHTING_CONFIG.keyDirectional.shadowMapSize}
        shadow-bias={LIGHTING_CONFIG.keyDirectional.shadowBias}
        shadow-normalBias={LIGHTING_CONFIG.keyDirectional.shadowNormalBias}
        shadow-camera-near={2}
        shadow-camera-far={95}
        shadow-camera-left={-38}
        shadow-camera-right={28}
        shadow-camera-top={28}
        shadow-camera-bottom={-8}
      />

      {/* Front-right architectural fill lifting camera-facing gunmetal facades */}
      <directionalLight
        ref={fillLightRef}
        position={LIGHTING_CONFIG.frontRightFill.position}
        intensity={LIGHTING_CONFIG.frontRightFill.intensity}
        color={LIGHTING_CONFIG.frontRightFill.color}
      />

      {/* Controlled back-rim SpotLight sculpting tower & stepped wing silhouettes */}
      <spotLight
        ref={backSpotRef}
        position={LIGHTING_CONFIG.backRimSpot.position}
        intensity={LIGHTING_CONFIG.backRimSpot.intensity}
        angle={LIGHTING_CONFIG.backRimSpot.angle}
        penumbra={LIGHTING_CONFIG.backRimSpot.penumbra}
        distance={LIGHTING_CONFIG.backRimSpot.distance}
        decay={LIGHTING_CONFIG.backRimSpot.decay}
        color={LIGHTING_CONFIG.backRimSpot.color}
      />

      {/* Architectural uplights */}
      <pointLight
        ref={towerUplightRef}
        position={LIGHTING_CONFIG.uplights.tower.position}
        intensity={LIGHTING_CONFIG.uplights.tower.intensity}
        distance={LIGHTING_CONFIG.uplights.tower.distance}
        decay={1.8}
        color="#FFFFFF"
      />
      <pointLight
        ref={facadeLightRef}
        position={LIGHTING_CONFIG.uplights.facade.position}
        intensity={LIGHTING_CONFIG.uplights.facade.intensity}
        distance={LIGHTING_CONFIG.uplights.facade.distance}
        decay={1.8}
        color="#F8F8F8"
      />
      <pointLight
        ref={leftMidUplightRef}
        position={LIGHTING_CONFIG.uplights.leftMid.position}
        intensity={LIGHTING_CONFIG.uplights.leftMid.intensity}
        distance={LIGHTING_CONFIG.uplights.leftMid.distance}
        decay={1.8}
        color="#F4F4F4"
      />
      <pointLight
        ref={leftFarUplightRef}
        position={LIGHTING_CONFIG.uplights.leftFar.position}
        intensity={LIGHTING_CONFIG.uplights.leftFar.intensity}
        distance={LIGHTING_CONFIG.uplights.leftFar.distance}
        decay={1.8}
        color="#EAEAEA"
      />
      <pointLight
        ref={rightUplightRef}
        position={LIGHTING_CONFIG.uplights.rightCorridor.position}
        intensity={LIGHTING_CONFIG.uplights.rightCorridor.intensity}
        distance={LIGHTING_CONFIG.uplights.rightCorridor.distance}
        decay={1.9}
        color="#F6F6F6"
      />
    </group>
  )
}
