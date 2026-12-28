import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { EcosystemGlassBay } from '@/components/ecosystem/EcosystemGlassBay'
import { createSignagePlateTexture } from '@/components/ecosystem/signageTexture'
import { createBrushedMetalTexture } from '@/components/scene/proceduralTextures'

const RYZE_SEAMS_X = [-14.2, -12.6, -11.0, -9.4, -7.8, -6.2]

/**
 * RYZEWORKS — Left Architectural Wing reconstructed from IMAGE 2:
 * - Dramatic far-left cantilevered roof overhang with glowing white soffit
 * - Forward-projecting RYZEWORKS / CREATIVE INFRASTRUCTURE architectural facade
 * - Floor-to-ceiling lower glass curtain-wall entrance & recessed connecting lobby
 * - Multi-level upper glass clerestory & landscaped connecting roof terrace
 */
export function RyzeworksStructure() {
  const brushedTex = useMemo(() => createBrushedMetalTexture(), [])
  const ryzeSignTex = useMemo(
    () => createSignagePlateTexture('RYZEWORKS', 'CREATIVE INFRASTRUCTURE', 'silver'),
    [],
  )

  const wingGraphite = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#2e323b',
        roughness: 0.42,
        metalness: 0.46,
        clearcoat: 0.28,
        clearcoatRoughness: 0.34,
        envMapIntensity: 1.6,
        roughnessMap: brushedTex,
        bumpMap: brushedTex,
        bumpScale: 0.014,
      }),
    [brushedTex],
  )

  const darkConcrete = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#232730',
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
      ryzeSignTex.dispose()
      wingGraphite.dispose()
      darkConcrete.dispose()
      brushedSteel.dispose()
    }
  }, [brushedTex, ryzeSignTex, wingGraphite, darkConcrete, brushedSteel])

  return (
    <group name="RyzeworksWing">
      {/* 1. DRAMATIC FAR-LEFT CANTILEVERED ROOF OVERHANG */}
      <mesh position={[-17.2, 10.6, 2.2]} material={wingGraphite} castShadow receiveShadow>
        <boxGeometry args={[12.8, 0.9, 7.2]} />
      </mesh>
      <mesh position={[-17.2, 11.1, 2.2]} material={brushedSteel}>
        <boxGeometry args={[12.96, 0.12, 7.36]} />
      </mesh>
      {/* Glowing white coffered soffit underneath far-left cantilever */}
      <mesh position={[-17.6, 10.12, 2.5]}>
        <boxGeometry args={[11.6, 0.06, 5.2]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Far-left 2-level glass pavilion tucked under cantilever */}
      <EcosystemGlassBay
        position={[-18.6, 4.8, 1.4]}
        size={[8.2, 9.6, 4.8]}
        mullionCount={8}
        transomCount={3}
        floors={2}
        interiorIntensity={0.82}
        showInteriorSilhouettes
      />

      {/* 2. PROMINENT PROJECTING RYZEWORKS FACADE VOLUME */}
      <group position={[-10.2, 6.4, 5.4]}>
        <mesh material={darkConcrete} castShadow receiveShadow>
          <boxGeometry args={[9.4, 5.4, 4.4]} />
        </mesh>
        {/* Crisp silver coping & corner framing */}
        <mesh position={[0, 2.77, 0]} material={brushedSteel}>
          <boxGeometry args={[9.56, 0.14, 4.56]} />
        </mesh>
        <mesh position={[-4.72, 0, 2.22]} material={brushedSteel}>
          <boxGeometry args={[0.1, 5.4, 0.1]} />
        </mesh>
        {/* Vertical brushed panel seam divisions */}
        {RYZE_SEAMS_X.map((x, idx) => (
          <mesh key={idx} position={[x + 10.2, 0, 2.21]} material={brushedSteel}>
            <boxGeometry args={[0.035, 5.3, 0.03]} />
          </mesh>
        ))}
        {/* Underside grazing soffit glow */}
        <mesh position={[0, -2.72, 0.6]}>
          <boxGeometry args={[9.0, 0.06, 2.4]} />
          <meshBasicMaterial color="#f8f9fb" />
        </mesh>

        {/* Integrated RYZEWORKS / CREATIVE INFRASTRUCTURE signage */}
        <mesh position={[0, 0.15, 2.24]}>
          <planeGeometry args={[7.4, 2.3]} />
          <meshStandardMaterial
            map={ryzeSignTex}
            emissiveMap={ryzeSignTex}
            emissive="#ffffff"
            emissiveIntensity={1.2}
            transparent
            roughness={0.22}
            metalness={0.8}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Floor-to-ceiling lower glass lobby directly beneath RYZEWORKS facade */}
      <EcosystemGlassBay
        position={[-10.2, 1.85, 5.0]}
        size={[9.2, 3.7, 3.8]}
        mullionCount={10}
        transomCount={1}
        floors={1}
        interiorIntensity={0.95}
        showInteriorSilhouettes
      />

      {/* 3. CONNECTING MULTI-LEVEL GLASS CORRIDORS & UPPER CLERESTORY (linking to AINTRIX) */}
      {/* Lower & Mid-Level Glass Bridge connecting RYZEWORKS to AINTRIX */}
      <EcosystemGlassBay
        position={[-4.2, 4.6, 2.2]}
        size={[5.6, 9.2, 3.6]}
        mullionCount={6}
        transomCount={3}
        floors={2}
        interiorIntensity={0.92}
        showInteriorSilhouettes
      />
      <mesh position={[-4.2, 9.35, 2.4]} material={brushedSteel} castShadow>
        <boxGeometry args={[6.0, 0.45, 4.4]} />
      </mesh>

      {/* Upper-Left Stepped Rooftop Glass Clerestory Setback */}
      <mesh position={[-9.8, 12.6, -0.6]} material={wingGraphite} castShadow receiveShadow>
        <boxGeometry args={[9.2, 4.4, 5.0]} />
      </mesh>
      <mesh position={[-9.8, 14.86, -0.6]} material={brushedSteel}>
        <boxGeometry args={[9.36, 0.12, 5.16]} />
      </mesh>
      <EcosystemGlassBay
        position={[-9.8, 12.4, 1.35]}
        size={[8.6, 3.8, 1.6]}
        mullionCount={8}
        transomCount={1}
        floors={1}
        interiorIntensity={0.98}
        showInteriorSilhouettes
      />
    </group>
  )
}
