import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { BuildingAnimationProgress } from '@/animations/buildingTimeline'
import { createInteriorWashTexture } from '@/components/scene/proceduralTextures'
import { MATERIAL_CONFIG } from '@/components/scene/sceneConfig'

interface GlassArchitectureProps {
  progressRef: React.RefObject<BuildingAnimationProgress>
}

interface GlassBaySpec {
  pos: [number, number, number]
  size: [number, number, number]
  mullionCount: number
  transomCount: number
}

const GLASS_BAYS: GlassBaySpec[] = [
  // Far-left receding ground & terrace galleries (positioned proud of tier cores)
  { pos: [-26.8, 1.85, 1.45], size: [4.2, 3.5, 1.8], mullionCount: 5, transomCount: 1 },
  { pos: [-22.4, 2.25, 1.35], size: [4.2, 4.3, 1.8], mullionCount: 5, transomCount: 1 },
  { pos: [-16.6, 2.45, 1.25], size: [7.6, 4.9, 2.0], mullionCount: 8, transomCount: 1 },
  // Left wing upper stepped glass galleries (clearly visible above colonnade deck)
  { pos: [-13.4, 8.2, 0.85], size: [4.1, 2.5, 1.6], mullionCount: 5, transomCount: 1 },
  { pos: [-8.6, 10.1, 0.45], size: [4.5, 3.0, 1.6], mullionCount: 5, transomCount: 1 },
  // Main central double-height glass colonnade beneath AINTRIX facade
  { pos: [-1.4, 2.55, 1.45], size: [18.4, 5.1, 2.4], mullionCount: 16, transomCount: 2 },
  // Central tower lower glowing atrium (proud of -0.6 tower face)
  { pos: [-2.0, 8.0, 0.05], size: [3.4, 5.4, 1.1], mullionCount: 4, transomCount: 2 },
  // Central tower upper recessed vertical glazed window slots (between fins)
  { pos: [-2.6, 14.8, -0.45], size: [0.6, 8.8, 0.35], mullionCount: 0, transomCount: 4 },
  { pos: [-1.7, 14.8, -0.45], size: [0.6, 8.8, 0.35], mullionCount: 0, transomCount: 4 },
  { pos: [-0.8, 14.8, -0.45], size: [0.6, 8.8, 0.35], mullionCount: 0, transomCount: 4 },
  // Stepped right tower upper vertical glazed slot
  { pos: [1.3, 12.6, -1.75], size: [2.8, 6.0, 0.8], mullionCount: 3, transomCount: 3 },
  // Right-side transparent glass entrance corridor (clean & unobstructed)
  { pos: [13.2, 2.55, 1.45], size: [10.8, 5.1, 2.4], mullionCount: 10, transomCount: 2 },
  // Upper-right recessed skybridge glass pavilion (behind terrace trees)
  { pos: [12.8, 7.45, -2.05], size: [7.6, 3.4, 2.0], mullionCount: 7, transomCount: 1 },
]

/**
 * Physically based curtain-wall glass architecture:
 * - Opaque gradient-lit interior walls + angled ceiling light coves for true depth
 * - Exterior MeshPhysicalMaterial glass with Schlick Fresnel grazing reflections
 * - Vertical and horizontal metallic mullions
 */
export function GlassArchitecture({ progressRef }: GlassArchitectureProps) {
  const groupRef = useRef<THREE.Group>(null)

  const interiorTex = useMemo(() => createInteriorWashTexture(), [])

  const ceilingGlowMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        emissive: '#ffffff',
        emissiveIntensity: 0,
        roughness: 0.25,
      }),
    [],
  )

  const interiorWallMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d4d6da',
        map: interiorTex,
        emissive: '#ffffff',
        emissiveMap: interiorTex,
        emissiveIntensity: 0,
        roughness: 0.55,
        metalness: 0.1,
      }),
    [interiorTex],
  )

  const glassMat = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      ...MATERIAL_CONFIG.glass,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })

    // Lightweight Schlick Fresnel alpha modulation so grazing angles reflect silver sky
    // while straight-on panes stay transparent onto the lit interiors
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        vec3 viewDir = normalize(vViewPosition);
        float fresnel = pow(1.0 - clamp(abs(dot(normal, viewDir)), 0.0, 1.0), 2.8);
        outgoingLight += vec3(0.26) * fresnel;
        diffuseColor.a *= mix(0.32, 0.88, fresnel);
        #include <opaque_fragment>
        `,
      )
    }
    return mat
  }, [])

  const mullionMat = useMemo(
    () => new THREE.MeshStandardMaterial({ ...MATERIAL_CONFIG.mullion }),
    [],
  )

  const ceilingGlowRef = useRef(ceilingGlowMat)
  const interiorWallRef = useRef(interiorWallMat)
  const glassMatRef = useRef(glassMat)

  useEffect(() => {
    ceilingGlowRef.current = ceilingGlowMat
    interiorWallRef.current = interiorWallMat
    glassMatRef.current = glassMat
    return () => {
      interiorTex.dispose()
      ceilingGlowMat.dispose()
      interiorWallMat.dispose()
      glassMat.dispose()
      mullionMat.dispose()
    }
  }, [interiorTex, ceilingGlowMat, interiorWallMat, glassMat, mullionMat])

  useFrame(() => {
    const p = progressRef.current
    if (!p || !groupRef.current) return

    const structureRise = THREE.MathUtils.smoothstep(p.structure, 0.1, 0.9)
    const lightUp = THREE.MathUtils.smoothstep(p.completion, 0.0, 0.85)

    groupRef.current.visible = structureRise > 0.01

    ceilingGlowRef.current.emissiveIntensity = lightUp * 2.0
    interiorWallRef.current.emissiveIntensity = 0.05 + lightUp * 0.56
    glassMatRef.current.opacity = structureRise * 0.46
  })

  return (
    <group ref={groupRef} name="GlassArchitecture">
      {GLASS_BAYS.map((bay, idx) => {
        const [w, h, d] = bay.size
        const mullionOffsets = Array.from({ length: bay.mullionCount }, (_, m) => {
          const t = (m + 1) / (bay.mullionCount + 1) - 0.5
          return t * w
        })
        const transomOffsets = Array.from({ length: bay.transomCount }, (_, tr) => {
          const t = (tr + 1) / (bay.transomCount + 1) - 0.5
          return t * h
        })

        return (
          <group key={idx} position={bay.pos}>
            {/* Recessed gradient-illuminated interior rear wall */}
            <mesh position={[0, 0, -d * 0.36]} material={interiorWallMat}>
              <planeGeometry args={[w * 0.96, h * 0.94]} />
            </mesh>

            {/* Angled upper light-cove ceiling baffle clearly visible from low camera */}
            <mesh
              position={[0, h * 0.41, -d * 0.04]}
              rotation={[Math.PI / 2 - 0.24, 0, 0]}
              material={ceilingGlowMat}
            >
              <planeGeometry args={[w * 0.94, d * 0.78]} />
            </mesh>

            {/* Subtle interior structural columns visible behind the glass */}
            {w > 2.0 &&
              [-w * 0.26, w * 0.26].map((cx, cIdx) => (
                <mesh key={cIdx} position={[cx, 0, -d * 0.1]} material={mullionMat}>
                  <boxGeometry args={[0.16, h * 0.94, 0.18]} />
                </mesh>
              ))}

            {/* Exterior reflective MeshPhysicalMaterial curtain-wall glass */}
            <mesh position={[0, 0, d / 2 - 0.05]} material={glassMat}>
              <planeGeometry args={[w, h]} />
            </mesh>

            {/* Vertical metallic mullions */}
            {mullionOffsets.map((mx, mIdx) => (
              <mesh
                key={`v-${mIdx}`}
                position={[mx, 0, d / 2]}
                material={mullionMat}
              >
                <boxGeometry args={[0.055, h, 0.12]} />
              </mesh>
            ))}

            {/* Horizontal metallic transoms */}
            {transomOffsets.map((ty, tIdx) => (
              <mesh
                key={`h-${tIdx}`}
                position={[0, ty, d / 2]}
                material={mullionMat}
              >
                <boxGeometry args={[w, 0.055, 0.1]} />
              </mesh>
            ))}
          </group>
        )
      })}
    </group>
  )
}
