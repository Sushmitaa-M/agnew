import { useMemo } from 'react'
import { getSharedGlassMaterials } from '@/components/ecosystem/ecosystemMaterials'

interface EcosystemGlassBayProps {
  position: [number, number, number]
  size: [number, number, number]
  mullionCount: number
  transomCount?: number
  interiorIntensity?: number
  rotationY?: number
  floors?: number
  showInteriorSilhouettes?: boolean
}

/**
 * Multi-layered architectural curtain-wall glass bay sharing a single
 * pre-compiled PBR material pool for optimal WebGL performance.
 */
export function EcosystemGlassBay({
  position,
  size,
  mullionCount,
  transomCount = 1,
  interiorIntensity = 0.85,
  rotationY = 0,
  floors = 1,
  showInteriorSilhouettes = false,
}: EcosystemGlassBayProps) {
  const [w, h, d] = size
  const mats = useMemo(() => getSharedGlassMaterials(), [])
  const isBright = interiorIntensity >= 0.9

  const wallMat = isBright ? mats.wallBright : mats.wallStandard
  const ceilingMat = isBright ? mats.ceilingBright : mats.ceilingStandard

  const mullionOffsets = useMemo(
    () =>
      Array.from({ length: mullionCount }, (_, i) => {
        const t = (i + 1) / (mullionCount + 1) - 0.5
        return t * (w - 0.08)
      }),
    [mullionCount, w],
  )

  const transomOffsets = useMemo(
    () =>
      Array.from({ length: transomCount }, (_, i) => {
        const t = (i + 1) / (transomCount + 1) - 0.5
        return t * (h - 0.08)
      }),
    [transomCount, h],
  )

  const floorHeight = h / floors

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Recessed gradient-illuminated interior rear wall */}
      <mesh position={[0, 0, -d * 0.38]} material={wallMat}>
        <planeGeometry args={[w * 0.96, h * 0.94]} />
      </mesh>

      {/* Per-floor illuminated ceiling light coves & separating concrete floor slabs */}
      {Array.from({ length: floors }, (_, fIdx) => {
        const floorBottom = -h / 2 + fIdx * floorHeight
        const ceilingY = floorBottom + floorHeight - 0.22
        return (
          <group key={`floor-${fIdx}`}>
            <mesh
              position={[0, ceilingY, -d * 0.08]}
              rotation={[Math.PI / 2 - 0.2, 0, 0]}
              material={ceilingMat}
            >
              <planeGeometry args={[w * 0.94, d * 0.74]} />
            </mesh>
            {fIdx > 0 && (
              <mesh position={[0, floorBottom, -d * 0.16]} material={mats.interiorStructure}>
                <boxGeometry args={[w * 0.96, 0.22, d * 0.55]} />
              </mesh>
            )}
            {showInteriorSilhouettes && w > 3.2 && (
              <>
                {[-w * 0.32, -w * 0.12, w * 0.08, w * 0.26].map((sx, sIdx) => (
                  <mesh
                    key={sIdx}
                    position={[sx, floorBottom + 0.85, -d * 0.22]}
                    material={mats.interiorStructure}
                  >
                    <boxGeometry args={[0.26, 1.55, 0.18]} />
                  </mesh>
                ))}
              </>
            )}
          </group>
        )
      })}

      {/* Subtle interior structural columns visible behind glass */}
      {w > 2.4 &&
        [-w * 0.3, 0, w * 0.3].map((cx, idx) => (
          <mesh key={idx} position={[cx, 0, -d * 0.14]} material={mats.interiorStructure}>
            <boxGeometry args={[0.16, h * 0.94, 0.24]} />
          </mesh>
        ))}

      {/* Exterior reflective MeshPhysicalMaterial curtain-wall glass */}
      <mesh position={[0, 0, d / 2 - 0.05]} material={mats.glass}>
        <planeGeometry args={[w, h]} />
      </mesh>

      {/* Top & bottom structural aluminum perimeter framing */}
      <mesh position={[0, h / 2 - 0.04, d / 2]} material={mats.mullion}>
        <boxGeometry args={[w, 0.08, 0.12]} />
      </mesh>
      <mesh position={[0, -h / 2 + 0.04, d / 2]} material={mats.mullion}>
        <boxGeometry args={[w, 0.08, 0.12]} />
      </mesh>

      {/* Thin aluminium vertical mullions */}
      {mullionOffsets.map((mx, idx) => (
        <mesh key={`v-${idx}`} position={[mx, 0, d / 2]} material={mats.mullion}>
          <boxGeometry args={[0.04, h - 0.04, 0.1]} />
        </mesh>
      ))}

      {/* Horizontal aluminium structural transoms */}
      {transomOffsets.map((ty, idx) => (
        <mesh key={`h-${idx}`} position={[0, ty, d / 2]} material={mats.mullion}>
          <boxGeometry args={[w - 0.04, 0.04, 0.08]} />
        </mesh>
      ))}
    </group>
  )
}
