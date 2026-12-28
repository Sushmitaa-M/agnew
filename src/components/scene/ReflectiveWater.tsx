import { MeshReflectorMaterial } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { BuildingAnimationProgress } from '@/animations/buildingTimeline'
import {
  createPaverTexture,
  createWaterRippleNormalMap,
} from '@/components/scene/proceduralTextures'
import { WATER_CONFIG } from '@/components/scene/sceneConfig'

interface ReflectiveWaterProps {
  progressRef: React.RefObject<BuildingAnimationProgress>
}

// Local-space coordinates along the water-side edge of the angled promenade
const PROMENADE_BOLLARD_Z = [10.0, 9.2, 4.2, 3.4, -2.0, -2.8]

/**
 * Foreground dark lakeside water with horizontal ripple reflections and
 * sleek dark honed-basalt architectural promenade (no bottom-right water bleed or glare).
 */
export function ReflectiveWater({ progressRef }: ReflectiveWaterProps) {
  const groupRef = useRef<THREE.Group>(null)
  const rippleNormal = useMemo(() => createWaterRippleNormalMap(), [])
  const paverTex = useMemo(() => createPaverTexture(), [])
  const rippleNormalRef = useRef(rippleNormal)

  useEffect(() => {
    rippleNormalRef.current = rippleNormal
    return () => {
      rippleNormal.dispose()
      paverTex.dispose()
    }
  }, [rippleNormal, paverTex])

  useFrame((_, delta) => {
    const p = progressRef.current
    if (!p || !groupRef.current) return
    const reveal = THREE.MathUtils.smoothstep(p.completion, 0.05, 0.88)
    groupRef.current.visible = reveal > 0.01
    groupRef.current.position.y = THREE.MathUtils.lerp(-0.15, 0, reveal)
    rippleNormalRef.current.offset.y += delta * 0.008
  })

  return (
    <group ref={groupRef} name="ReflectiveWater">
      {/* Dark reflective lakeside water contained cleanly to the left/center basin */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-28, 0.01, 16.5]}>
        <planeGeometry args={[92, 42]} />
        <MeshReflectorMaterial
          blur={WATER_CONFIG.blur}
          resolution={WATER_CONFIG.resolution}
          mixBlur={WATER_CONFIG.mixBlur}
          mixStrength={WATER_CONFIG.mixStrength}
          roughness={WATER_CONFIG.roughness}
          depthScale={0}
          color={WATER_CONFIG.color}
          metalness={WATER_CONFIG.metalness}
          mirror={WATER_CONFIG.mirror}
          normalMap={rippleNormal}
          normalScale={new THREE.Vector2(...WATER_CONFIG.normalScale)}
        />
      </mesh>

      {/* Building plaza apron */}
      <mesh position={[-12, 0.03, 0.8]} receiveShadow>
        <boxGeometry args={[108, 0.06, 9.4]} />
        <meshStandardMaterial
          color={WATER_CONFIG.plazaApron.color}
          roughness={WATER_CONFIG.plazaApron.roughness}
          metalness={WATER_CONFIG.plazaApron.metalness}
          envMapIntensity={WATER_CONFIG.plazaApron.envMapIntensity}
          roughnessMap={paverTex}
          bumpMap={paverTex}
          bumpScale={0.015}
        />
      </mesh>

      {/* Shoreline architectural coping wall & damp waterline lip */}
      <mesh position={[-22, 0.09, 5.45]} receiveShadow>
        <boxGeometry args={[96, 0.18, 0.36]} />
        <meshStandardMaterial color="#23252a" roughness={0.55} metalness={0.35} />
      </mesh>
      <mesh position={[-22, 0.015, 5.65]}>
        <boxGeometry args={[96, 0.05, 0.2]} />
        <meshStandardMaterial color="#07080a" roughness={0.18} metalness={0.4} />
      </mesh>

      {/* Sleek dark wet-look foreground promenade walkway */}
      <group position={[17.2, 0.05, 14.8]} rotation={[0, -0.5, 0]}>
        {/* Dark matte shoreline embankment extending right of promenade so no water bleeds under corner */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[14.0, -0.015, 0]} receiveShadow>
          <planeGeometry args={[28, 40]} />
          <meshStandardMaterial color="#07080a" roughness={0.92} metalness={0.05} />
        </mesh>
        <mesh receiveShadow>
          <boxGeometry args={[7.2, 0.14, 34]} />
          <meshStandardMaterial
            color={WATER_CONFIG.pavement.color}
            roughness={WATER_CONFIG.pavement.roughness}
            metalness={WATER_CONFIG.pavement.metalness}
            envMapIntensity={WATER_CONFIG.pavement.envMapIntensity}
            roughnessMap={paverTex}
            bumpMap={paverTex}
            bumpScale={0.018}
          />
        </mesh>

        {/* Flush water-edge granite curb */}
        <mesh position={[-3.6, 0.06, 0]} receiveShadow>
          <boxGeometry args={[0.28, 0.18, 34]} />
          <meshStandardMaterial color="#25272c" roughness={0.52} metalness={0.38} />
        </mesh>

        {/* Wet waterline shadow lip meeting water surface */}
        <mesh position={[-3.78, -0.01, 0]}>
          <boxGeometry args={[0.22, 0.08, 34]} />
          <meshStandardMaterial color="#07080a" roughness={0.16} metalness={0.45} />
        </mesh>

        {/* Shielded architectural bollards cleanly mounted on deck inside the curb */}
        {PROMENADE_BOLLARD_Z.map((zLocal, idx) => (
          <group key={idx} position={[-3.15, 0.24, zLocal]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.045, 0.055, 0.36, 8]} />
              <meshStandardMaterial color="#1a1b1f" roughness={0.4} metalness={0.75} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.042, 0.042, 0.05, 8]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive="#ffffff"
                emissiveIntensity={1.15}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}
