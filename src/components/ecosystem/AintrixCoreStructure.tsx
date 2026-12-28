import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { EcosystemGlassBay } from '@/components/ecosystem/EcosystemGlassBay'
import { createSignagePlateTexture } from '@/components/ecosystem/signageTexture'
import { createBrushedMetalTexture } from '@/components/scene/proceduralTextures'

const FACADE_RIBS_X = [-3.6, -2.2, -0.8, 0.6, 2.0, 3.4]
const TOWER_SEAMS_X = [-2.4, -0.8, 0.8, 2.4]

/**
 * Central AINTRIX Headquarters reconstructed from IMAGE 2:
 * - Tall dominant vertical tower rising behind the main facade with vertical dark-glass
 *   sections, illuminated vertical corner cleft, and bright roofline edge
 * - Large projecting dark metallic AINTRIX facade box cantilevered forward at mid-upper height
 *   with crisp brushed-steel framing, illuminated lower gradient, and integrated AINTRIX signage
 * - Recessed multi-level transparent glass atrium beneath & beside the projecting box
 * - Stepped rear-right glass & graphite bridge volume connecting to SHADOWS SPHERE
 */
export function AintrixCoreStructure() {
  const brushedTex = useMemo(() => createBrushedMetalTexture(), [])
  const aintrixSignTex = useMemo(
    () => createSignagePlateTexture('AINTRIX', 'PARENT ORGANISATION', 'dark'),
    [],
  )

  const charcoalMetal = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#2d313a',
        roughness: 0.42,
        metalness: 0.48,
        clearcoat: 0.28,
        clearcoatRoughness: 0.34,
        envMapIntensity: 1.65,
        roughnessMap: brushedTex,
        bumpMap: brushedTex,
        bumpScale: 0.015,
      }),
    [brushedTex],
  )

  const graphiteCladding = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#252932',
        roughness: 0.46,
        metalness: 0.42,
        envMapIntensity: 1.45,
        roughnessMap: brushedTex,
        bumpMap: brushedTex,
        bumpScale: 0.012,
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
      aintrixSignTex.dispose()
      charcoalMetal.dispose()
      graphiteCladding.dispose()
      brushedSteel.dispose()
    }
  }, [brushedTex, aintrixSignTex, charcoalMetal, graphiteCladding, brushedSteel])

  return (
    <group position={[0, 0, -1.5]} name="AintrixHeadquarters">
      {/* 1. TALL CENTRAL VERTICAL TOWER (Dominant focal monolith) */}
      <group position={[-1.4, 0, -4.4]}>
        {/* Main central vertical tower body */}
        <mesh position={[0, 10.6, 0]} material={graphiteCladding} castShadow receiveShadow>
          <boxGeometry args={[8.4, 21.2, 6.2]} />
        </mesh>
        {/* Bright illuminated roofline coping */}
        <mesh position={[0, 21.27, 0]} material={brushedSteel}>
          <boxGeometry args={[8.56, 0.14, 6.36]} />
        </mesh>
        <mesh position={[0, 21.14, 3.12]}>
          <boxGeometry args={[8.4, 0.06, 0.06]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* Left vertical curtain-wall glass bay running up the tower height (signature IMAGE 2 feature) */}
        <EcosystemGlassBay
          position={[-2.6, 13.4, 2.75]}
          size={[2.6, 14.8, 0.9]}
          mullionCount={3}
          transomCount={6}
          floors={4}
          interiorIntensity={0.88}
        />
        {/* Illuminated vertical corner edge cleft */}
        <mesh position={[-4.22, 10.8, 3.12]}>
          <boxGeometry args={[0.1, 20.6, 0.1]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* Right-side vertical curtain-wall division & panel seams */}
        <EcosystemGlassBay
          position={[1.8, 15.6, 2.75]}
          size={[3.8, 10.2, 0.9]}
          mullionCount={4}
          transomCount={4}
          floors={3}
          interiorIntensity={0.55}
        />
        {TOWER_SEAMS_X.map((x, idx) => (
          <mesh key={idx} position={[x, 10.6, 3.12]} material={brushedSteel}>
            <boxGeometry args={[0.04, 21.0, 0.04]} />
          </mesh>
        ))}

        {/* Rear-left projecting tower fin blade */}
        <mesh position={[-5.2, 8.8, 0.6]} material={charcoalMetal} castShadow receiveShadow>
          <boxGeometry args={[2.4, 17.6, 5.2]} />
        </mesh>
        <mesh position={[-5.2, 17.66, 0.6]} material={brushedSteel}>
          <boxGeometry args={[2.52, 0.12, 5.32]} />
        </mesh>
      </group>

      {/* 2. PROJECTING AINTRIX SIGNATURE FACADE VOLUME (Prominent forward cantilever) */}
      <group position={[1.2, 11.4, 1.4]}>
        <mesh material={charcoalMetal} castShadow receiveShadow>
          <boxGeometry args={[8.8, 7.6, 6.2]} />
        </mesh>
        {/* Crisp silver-steel perimeter trim & architectural edge highlight */}
        <mesh position={[0, 3.87, 0]} material={brushedSteel}>
          <boxGeometry args={[8.96, 0.14, 6.36]} />
        </mesh>
        <mesh position={[-4.42, 0, 3.12]} material={brushedSteel}>
          <boxGeometry args={[0.1, 7.6, 0.1]} />
        </mesh>
        <mesh position={[4.42, 0, 3.12]} material={brushedSteel}>
          <boxGeometry args={[0.1, 7.6, 0.1]} />
        </mesh>

        {/* Subtle vertical brushed-metal cladding ribs */}
        {FACADE_RIBS_X.map((x, idx) => (
          <mesh key={idx} position={[x, 0, 3.11]} material={brushedSteel}>
            <boxGeometry args={[0.035, 7.5, 0.03]} />
          </mesh>
        ))}

        {/* Underside cantilevered soffit illumination washing down onto glass atrium */}
        <mesh position={[0, -3.82, 1.2]}>
          <boxGeometry args={[8.4, 0.07, 3.2]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* Integrated silver-white AINTRIX + PARENT ORGANISATION signage */}
        <mesh position={[0, 0.55, 3.14]}>
          <planeGeometry args={[7.4, 2.3]} />
          <meshStandardMaterial
            map={aintrixSignTex}
            emissiveMap={aintrixSignTex}
            emissive="#ffffff"
            emissiveIntensity={1.2}
            transparent
            roughness={0.22}
            metalness={0.8}
            depthWrite={false}
          />
        </mesh>

        {/* Connected glass side-extension stepping back to the right */}
        <EcosystemGlassBay
          position={[6.2, -0.4, -0.4]}
          size={[4.0, 6.6, 4.8]}
          mullionCount={4}
          transomCount={2}
          floors={2}
          interiorIntensity={0.78}
        />
        <mesh position={[6.2, 3.0, -0.4]} material={brushedSteel} castShadow>
          <boxGeometry args={[4.2, 0.35, 5.0]} />
        </mesh>
      </group>

      {/* 3. MULTI-LEVEL TRANSPARENT GLASS ATRIUM DIRECTLY UNDER AINTRIX FACADE */}
      <EcosystemGlassBay
        position={[1.0, 3.8, 1.2]}
        size={[8.6, 7.6, 4.6]}
        mullionCount={8}
        transomCount={3}
        floors={2}
        interiorIntensity={1.08}
        showInteriorSilhouettes
      />
    </group>
  )
}
