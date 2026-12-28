import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { EcosystemGlassBay } from '@/components/ecosystem/EcosystemGlassBay'
import { createSignagePlateTexture } from '@/components/ecosystem/signageTexture'
import { createBrushedMetalTexture } from '@/components/scene/proceduralTextures'

const SHADOWS_SEAMS_X = [-4.5, -2.7, -0.9, 0.9, 2.7, 4.5]
const RIGHT_PIERS_X = [6.2, 9.8, 13.4, 17.0, 20.6, 23.2]

/**
 * SHADOWS SPHERE — Right Architectural Wing reconstructed from IMAGE 2:
 * - Substantial multi-level right structure with prominent SHADOWS SPHERE / ENTERPRISE SYSTEMS facade
 * - 3-tier transparent curtain-wall glass corridors linking cleanly to Central AINTRIX
 * - Wide grounded elevated architectural ramp ascending smoothly from central plaza to 2nd-level terrace
 */
export function ShadowsSphereStructure() {
  const brushedTex = useMemo(() => createBrushedMetalTexture(), [])
  const shadowsSignTex = useMemo(
    () => createSignagePlateTexture('SHADOWS SPHERE', 'ENTERPRISE SYSTEMS', 'dark'),
    [],
  )

  const rightGraphite = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#2c3039',
        roughness: 0.42,
        metalness: 0.46,
        clearcoat: 0.28,
        clearcoatRoughness: 0.34,
        envMapIntensity: 1.6,
        roughnessMap: brushedTex,
        bumpMap: brushedTex,
        bumpScale: 0.015,
      }),
    [brushedTex],
  )

  const darkCore = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#21252e',
        roughness: 0.48,
        metalness: 0.38,
        envMapIntensity: 1.4,
        roughnessMap: brushedTex,
        bumpMap: brushedTex,
        bumpScale: 0.01,
      }),
    [brushedTex],
  )

  const brushedSteel = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#5b6270',
        roughness: 0.25,
        metalness: 0.76,
        clearcoat: 0.4,
        envMapIntensity: 1.9,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      brushedTex.dispose()
      shadowsSignTex.dispose()
      rightGraphite.dispose()
      darkCore.dispose()
      brushedSteel.dispose()
    }
  }, [brushedTex, shadowsSignTex, rightGraphite, darkCore, brushedSteel])

  return (
    <group name="ShadowsSphereWing">
      {/* 1. PROMINENT PROJECTING SHADOWS SPHERE UPPER FACADE */}
      <group position={[17.8, 11.2, 2.2]}>
        <mesh material={rightGraphite} castShadow receiveShadow>
          <boxGeometry args={[11.6, 7.0, 5.8]} />
        </mesh>
        {/* Crisp top coping & illuminated right corner edge */}
        <mesh position={[0, 3.57, 0]} material={brushedSteel}>
          <boxGeometry args={[11.76, 0.14, 5.96]} />
        </mesh>
        <mesh position={[5.82, -2.0, 2.92]}>
          <boxGeometry args={[0.08, 11.0, 0.08]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* Vertical metallic cladding ribs */}
        {SHADOWS_SEAMS_X.map((x, idx) => (
          <mesh key={idx} position={[x, 0, 2.91]} material={brushedSteel}>
            <boxGeometry args={[0.04, 6.9, 0.04]} />
          </mesh>
        ))}

        {/* Upward-grazing bright soffit edge lighting beneath SHADOWS SPHERE */}
        <mesh position={[0, -3.52, 0.8]}>
          <boxGeometry args={[11.2, 0.07, 2.8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* Integrated SHADOWS SPHERE / ENTERPRISE SYSTEMS signage */}
        <mesh position={[0, 0.25, 2.94]}>
          <planeGeometry args={[8.4, 2.6]} />
          <meshStandardMaterial
            map={shadowsSignTex}
            emissiveMap={shadowsSignTex}
            emissive="#ffffff"
            emissiveIntensity={1.25}
            transparent
            roughness={0.22}
            metalness={0.82}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* 2. CONNECTED MULTI-LEVEL GLASS CORRIDORS (linking AINTRIX to SHADOWS SPHERE) */}
      {/* Lower 2-level transparent glass wing spanning beneath SHADOWS SPHERE */}
      <EcosystemGlassBay
        position={[14.4, 3.85, 1.8]}
        size={[18.2, 7.7, 3.8]}
        mullionCount={16}
        transomCount={3}
        floors={2}
        interiorIntensity={0.96}
        showInteriorSilhouettes
      />

      {/* Mid-level cantilevered horizontal dividing slab */}
      <mesh position={[14.4, 3.9, 2.6]} material={brushedSteel} castShadow receiveShadow>
        <boxGeometry args={[18.6, 0.42, 4.6]} />
      </mesh>
      <mesh position={[14.4, 3.66, 3.6]}>
        <boxGeometry args={[18.2, 0.05, 1.4]} />
        <meshBasicMaterial color="#f5f5f3" />
      </mesh>

      {/* Upper 3rd-level connecting glass bridge gallery (between AINTRIX & SHADOWS SPHERE) */}
      <EcosystemGlassBay
        position={[8.8, 9.6, 0.6]}
        size={[7.4, 3.8, 3.2]}
        mullionCount={7}
        transomCount={1}
        floors={1}
        interiorIntensity={0.95}
        showInteriorSilhouettes
      />
      <mesh position={[8.8, 11.6, 0.6]} material={darkCore} castShadow>
        <boxGeometry args={[7.8, 0.9, 4.4]} />
      </mesh>
      <mesh position={[8.8, 12.1, 0.6]} material={brushedSteel}>
        <boxGeometry args={[7.94, 0.12, 4.54]} />
      </mesh>

      {/* Structural outer colonnade piers framing right entrance */}
      {RIGHT_PIERS_X.map((x, idx) => (
        <mesh key={idx} position={[x, 3.85, 3.85]} material={darkCore} castShadow receiveShadow>
          <boxGeometry args={[0.42, 7.7, 0.65]} />
        </mesh>
      ))}

      {/* 3. ELEVATED ARCHITECTURAL PEDESTRIAN RAMP & TERRACE PODIUM (IMAGE 2 center-right) */}
      {/* Sweeping diagonal pedestrian ramp rising smoothly from central plaza to 2nd-level terrace */}
      <group position={[7.6, 2.0, 5.4]} rotation={[0, 0.12, 0.25]}>
        <mesh material={darkCore} castShadow receiveShadow>
          <boxGeometry args={[13.6, 0.48, 2.3]} />
        </mesh>
        <mesh position={[0, 0.48, 1.08]} material={brushedSteel}>
          <boxGeometry args={[13.6, 0.48, 0.14]} />
        </mesh>
        <mesh position={[0, 0.48, -1.08]} material={brushedSteel}>
          <boxGeometry args={[13.6, 0.48, 0.14]} />
        </mesh>
        {/* Underside architectural light strip */}
        <mesh position={[0, -0.26, 0]}>
          <boxGeometry args={[13.2, 0.05, 1.5]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* Grounded ramp landing podium & right glass terrace base */}
      <mesh position={[16.2, 1.95, 4.6]} material={darkCore} castShadow receiveShadow>
        <boxGeometry args={[5.6, 3.9, 3.2]} />
      </mesh>
      <mesh position={[16.2, 3.92, 4.6]} material={brushedSteel}>
        <boxGeometry args={[5.76, 0.12, 3.36]} />
      </mesh>
    </group>
  )
}
