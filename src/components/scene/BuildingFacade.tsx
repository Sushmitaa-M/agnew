import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { BuildingAnimationProgress } from '@/animations/buildingTimeline'
import { createBrushedMetalTexture } from '@/components/scene/proceduralTextures'
import { MATERIAL_CONFIG } from '@/components/scene/sceneConfig'

interface BuildingFacadeProps {
  progressRef: React.RefObject<BuildingAnimationProgress>
}

interface GlyphDrawSpec {
  path: string
  width: number
}

const SIGNAGE_GLYPHS: GlyphDrawSpec[] = [
  { path: 'M58 2 L114 98 H94 L58 34 L22 98 H2 Z', width: 116 },
  { path: 'M4 2 H24 V98 H4 Z', width: 28 },
  { path: 'M4 2 H22 L78 72 V2 H96 V98 H78 L22 28 V98 H4 Z', width: 100 },
  { path: 'M2 2 H102 V19 H61 V98 H43 V19 H2 Z', width: 104 },
  {
    path: 'M4 2 H62 C82 2 94 14 94 31 C94 46 84 56 67 59 L95 98 H74 L48 61 H23 V98 H5 V44 H61 C71 44 76 39 76 31 C76 23 71 18 61 18 H4 Z',
    width: 98,
  },
  { path: 'M4 2 H24 V98 H4 Z', width: 28 },
  { path: 'M4 2 H26 L54 39 L82 2 H104 L65 50 L105 98 H83 L54 60 L25 98 H3 L43 50 Z', width: 108 },
]

function createAintrixSignageTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 256
  const ctx = canvas.getContext('2d')!

  ctx.clearRect(0, 0, canvas.width, canvas.height)

  const gap = 28
  const totalUnits =
    SIGNAGE_GLYPHS.reduce((sum, g) => sum + g.width, 0) +
    gap * (SIGNAGE_GLYPHS.length - 1)

  const targetWidth = canvas.width * 0.74
  const scale = targetWidth / totalUnits
  const startX = (canvas.width - targetWidth) / 2
  const startY = (canvas.height - 100 * scale) / 2

  const grad = ctx.createLinearGradient(startX, startY, startX + targetWidth, startY + 100 * scale)
  grad.addColorStop(0, '#FFFFFF')
  grad.addColorStop(0.35, '#EAEAEA')
  grad.addColorStop(0.65, '#C8C8C8')
  grad.addColorStop(1, '#FFFFFF')

  ctx.save()
  ctx.shadowColor = 'rgba(255, 255, 255, 0.65)'
  ctx.shadowBlur = 12
  ctx.fillStyle = grad

  let cursorX = startX
  for (const glyph of SIGNAGE_GLYPHS) {
    ctx.save()
    ctx.translate(cursorX, startY)
    ctx.scale(scale, scale)
    ctx.fill(new Path2D(glyph.path))
    ctx.restore()
    cursorX += (glyph.width + gap) * scale
  }
  ctx.restore()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}

/**
 * Main AINTRIX cantilevered signature facade:
 * - Prominent brushed dark-charcoal metallic volume projecting forward in central-right
 * - Recessed front architectural frame with crisp silver edge highlights
 * - Integrated illuminated AINTRIX wordmark signage
 */
export function BuildingFacade({ progressRef }: BuildingFacadeProps) {
  const groupRef = useRef<THREE.Group>(null)
  const signMatRef = useRef<THREE.MeshStandardMaterial>(null)

  const signageTexture = useMemo(() => createAintrixSignageTexture(), [])
  const brushedTex = useMemo(() => createBrushedMetalTexture(), [])

  const facadeMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#22252b',
        roughness: 0.34,
        metalness: 0.64,
        clearcoat: 0.28,
        clearcoatRoughness: 0.36,
        envMapIntensity: 1.55,
        roughnessMap: brushedTex,
        bumpMap: brushedTex,
        bumpScale: 0.012,
      }),
    [brushedTex],
  )

  const trimMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ ...MATERIAL_CONFIG.trimHighlight }),
    [],
  )

  useEffect(() => {
    return () => {
      signageTexture.dispose()
      brushedTex.dispose()
      facadeMat.dispose()
      trimMat.dispose()
    }
  }, [signageTexture, brushedTex, facadeMat, trimMat])

  useFrame(() => {
    const p = progressRef.current
    if (!p || !groupRef.current) return

    const rise = THREE.MathUtils.smoothstep(p.structure, 0.22, 0.96)
    groupRef.current.visible = rise > 0.005
    groupRef.current.position.y = THREE.MathUtils.lerp(-6, 7.9, rise)

    if (signMatRef.current) {
      const signReveal = THREE.MathUtils.smoothstep(p.completion, 0.12, 0.88)
      signMatRef.current.opacity = signReveal
      signMatRef.current.emissiveIntensity = signReveal * 1.35
    }
  })

  return (
    <group ref={groupRef} position={[3.8, 7.9, 0.15]} name="MainFacade">
      {/* Recessed inner core of the projecting facade */}
      <mesh material={facadeMat} castShadow receiveShadow>
        <boxGeometry args={[8.4, 4.0, 5.2]} />
      </mesh>

      {/* Top architectural coping overhang with metallic edge highlight */}
      <mesh position={[0, 2.08, 0.12]} material={trimMat} castShadow>
        <boxGeometry args={[8.72, 0.18, 5.48]} />
      </mesh>

      {/* Left & Right vertical side-frame pilasters for architectural depth */}
      <mesh position={[-4.26, 0, 0.1]} material={trimMat} castShadow>
        <boxGeometry args={[0.2, 4.18, 5.42]} />
      </mesh>
      <mesh position={[4.26, 0, 0.1]} material={trimMat} castShadow>
        <boxGeometry args={[0.2, 4.18, 5.42]} />
      </mesh>

      {/* Subtle illuminated side-reveal vertical light strip */}
      <mesh position={[4.37, 0, -1.6]}>
        <boxGeometry args={[0.04, 3.8, 0.08]} />
        <meshBasicMaterial color="#f2f2f0" />
      </mesh>

      {/* Facade underside deep soffit illumination */}
      <mesh position={[0, -2.02, 0.7]}>
        <boxGeometry args={[8.0, 0.06, 3.4]} />
        <meshBasicMaterial color="#f5f5f3" />
      </mesh>

      {/* Physically mounted AINTRIX signage on front architectural face */}
      <mesh position={[0, 0.14, 2.63]}>
        <planeGeometry args={[6.8, 1.7]} />
        <meshStandardMaterial
          ref={signMatRef}
          map={signageTexture}
          emissiveMap={signageTexture}
          emissive="#FFFFFF"
          emissiveIntensity={0}
          transparent
          opacity={0}
          roughness={0.22}
          metalness={0.85}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
