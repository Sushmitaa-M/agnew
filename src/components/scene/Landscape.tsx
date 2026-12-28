import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { BuildingAnimationProgress } from '@/animations/buildingTimeline'
import { createLeafClusterTexture } from '@/components/scene/proceduralTextures'

interface LandscapeProps {
  progressRef: React.RefObject<BuildingAnimationProgress>
}

interface TreePlacement {
  pos: [number, number, number]
  scaleXZ: number
  scaleY: number
  rotY: number
}

const TREE_PLACEMENTS: TreePlacement[] = [
  // Distant left shoreline receding naturally into atmospheric mist
  { pos: [-66.0, 0, 4.6], scaleXZ: 0.78, scaleY: 0.72, rotY: 0.4 },
  { pos: [-59.5, 0, 5.1], scaleXZ: 0.85, scaleY: 0.88, rotY: 1.9 },
  { pos: [-53.0, 0, 4.4], scaleXZ: 0.72, scaleY: 0.75, rotY: 2.8 },
  { pos: [-47.5, 0, 4.9], scaleXZ: 0.92, scaleY: 0.84, rotY: 0.9 },
  { pos: [-42.0, 0, 4.5], scaleXZ: 0.82, scaleY: 0.9, rotY: 3.7 },
  { pos: [-37.2, 0, 4.8], scaleXZ: 0.95, scaleY: 0.82, rotY: 1.4 },
  { pos: [-33.0, 0, 4.6], scaleXZ: 0.86, scaleY: 0.95, rotY: 2.5 },
  // Primary left waterfront trees (natural varied proportions, secondary to architecture)
  { pos: [-28.8, 0, 4.8], scaleXZ: 0.88, scaleY: 0.92, rotY: 0.3 },
  { pos: [-25.6, 0, 4.9], scaleXZ: 0.76, scaleY: 0.8, rotY: 2.1 },
  { pos: [-21.4, 0, 4.7], scaleXZ: 0.94, scaleY: 0.88, rotY: 4.2 },
  { pos: [-17.8, 0, 4.8], scaleXZ: 0.7, scaleY: 0.76, rotY: 1.1 },
  { pos: [-13.6, 0, 4.6], scaleXZ: 0.84, scaleY: 0.86, rotY: 3.4 },
  { pos: [-9.2, 0, 4.7], scaleXZ: 0.74, scaleY: 0.78, rotY: 5.0 },
  // Right courtyard & promenade landscaping (clear of central reflection corridor)
  { pos: [8.4, 0, 4.6], scaleXZ: 0.68, scaleY: 0.72, rotY: 0.7 },
  { pos: [17.4, 0, 4.8], scaleXZ: 0.82, scaleY: 0.85, rotY: 2.9 },
  { pos: [20.6, 0, 5.2], scaleXZ: 0.9, scaleY: 0.86, rotY: 1.5 },
  { pos: [22.8, 0, 8.6], scaleXZ: 0.78, scaleY: 0.82, rotY: 4.1 },
  // Upper-right terrace planters (positioned cleanly on cantilever deck at z=2.0)
  { pos: [11.2, 5.68, 2.0], scaleXZ: 0.52, scaleY: 0.56, rotY: 0.8 },
  { pos: [13.0, 5.68, 1.95], scaleXZ: 0.48, scaleY: 0.5, rotY: 2.3 },
  { pos: [14.8, 5.68, 2.05], scaleXZ: 0.54, scaleY: 0.52, rotY: 4.0 },
]

// Asymmetric branch tip pockets for layered foliage cards around the multi-branch skeleton
const FOLIAGE_TUFT_OFFSETS: { pos: [number, number, number]; scale: number; rot: [number, number, number] }[] = [
  { pos: [0.0, 3.35, 0.0], scale: 1.05, rot: [0.15, 0.2, 0.1] },
  { pos: [-0.72, 2.78, 0.34], scale: 0.95, rot: [0.25, 1.1, -0.2] },
  { pos: [0.76, 2.86, -0.28], scale: 0.92, rot: [-0.2, 2.2, 0.18] },
  { pos: [0.24, 2.68, 0.74], scale: 0.88, rot: [0.3, 0.7, 0.22] },
  { pos: [-0.3, 2.92, -0.7], scale: 0.9, rot: [-0.25, 1.8, -0.15] },
  { pos: [-1.05, 2.35, -0.16], scale: 0.82, rot: [0.18, 2.7, 0.3] },
  { pos: [1.02, 2.42, 0.38], scale: 0.84, rot: [-0.15, 0.4, -0.28] },
  { pos: [-0.45, 3.18, 0.42], scale: 0.86, rot: [0.12, 1.5, 0.24] },
  { pos: [0.48, 3.22, -0.38], scale: 0.85, rot: [-0.22, 2.9, -0.12] },
  { pos: [0.0, 2.45, -0.45], scale: 0.78, rot: [0.28, 0.9, -0.18] },
  { pos: [-0.55, 2.15, 0.55], scale: 0.74, rot: [-0.12, 2.0, 0.26] },
  { pos: [0.58, 2.22, 0.62], scale: 0.76, rot: [0.22, 1.3, -0.22] },
  { pos: [-0.15, 3.55, -0.12], scale: 0.78, rot: [0.08, 2.5, 0.14] },
  { pos: [0.82, 2.65, -0.58], scale: 0.75, rot: [-0.28, 0.6, 0.2] },
  { pos: [-0.85, 2.62, 0.58], scale: 0.76, rot: [0.2, 1.9, -0.25] },
]

function appendSegment(
  positions: number[],
  normals: number[],
  uvs: number[],
  start: THREE.Vector3,
  end: THREE.Vector3,
  rBottom: number,
  rTop: number,
  radialSegments = 6,
) {
  const dir = new THREE.Vector3().subVectors(end, start)
  const len = dir.length()
  if (len < 0.001) return

  const geom = new THREE.CylinderGeometry(rTop, rBottom, len, radialSegments, 1, false)
  const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5)
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize(),
  )
  const mat = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1))
  geom.applyMatrix4(mat)

  const nonIndexed = geom.toNonIndexed()
  const posAttr = nonIndexed.getAttribute('position')
  const normAttr = nonIndexed.getAttribute('normal')
  const uvAttr = nonIndexed.getAttribute('uv')

  for (let i = 0; i < posAttr.count; i++) {
    positions.push(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i))
    normals.push(normAttr.getX(i), normAttr.getY(i), normAttr.getZ(i))
    uvs.push(uvAttr.getX(i), uvAttr.getY(i))
  }

  geom.dispose()
  nonIndexed.dispose()
}

/**
 * Builds a single organic multi-branch architectural tree skeleton BufferGeometry.
 */
function createTreeSkeletonGeometry(): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []

  // Flared lower trunk -> gently curving upper trunk
  appendSegment(positions, normals, uvs, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.03, 1.15, 0.02), 0.11, 0.075, 7)
  appendSegment(positions, normals, uvs, new THREE.Vector3(0.03, 1.15, 0.02), new THREE.Vector3(-0.02, 2.25, -0.02), 0.075, 0.042, 6)
  appendSegment(positions, normals, uvs, new THREE.Vector3(-0.02, 2.25, -0.02), new THREE.Vector3(0.0, 3.15, 0.02), 0.042, 0.018, 5)

  // Primary asymmetric limbs & secondary forked twigs
  const branches: [THREE.Vector3, THREE.Vector3, number, number][] = [
    [new THREE.Vector3(0.02, 1.45, 0.01), new THREE.Vector3(-0.68, 2.35, 0.3), 0.045, 0.02],
    [new THREE.Vector3(-0.68, 2.35, 0.3), new THREE.Vector3(-1.02, 2.55, -0.1), 0.02, 0.009],
    [new THREE.Vector3(0.01, 1.65, 0.0), new THREE.Vector3(0.72, 2.48, -0.25), 0.042, 0.018],
    [new THREE.Vector3(0.72, 2.48, -0.25), new THREE.Vector3(1.0, 2.58, 0.32), 0.018, 0.008],
    [new THREE.Vector3(-0.01, 1.85, -0.01), new THREE.Vector3(0.22, 2.65, 0.7), 0.036, 0.016],
    [new THREE.Vector3(-0.02, 2.05, -0.02), new THREE.Vector3(-0.32, 2.85, -0.66), 0.034, 0.014],
    [new THREE.Vector3(0.0, 2.4, 0.0), new THREE.Vector3(-0.44, 3.12, 0.38), 0.024, 0.01],
    [new THREE.Vector3(0.0, 2.48, 0.0), new THREE.Vector3(0.46, 3.15, -0.35), 0.022, 0.01],
  ]

  for (const [s, e, rb, rt] of branches) {
    appendSegment(positions, normals, uvs, s, e, rb, rt, 5)
  }

  const geom = new THREE.BufferGeometry()
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  return geom
}

/**
 * Builds crossed botanical card geometry (2 intersecting angled quads) for rich
 * multi-angle tree foliage silhouettes in a single InstancedMesh draw call.
 */
function createCrossedTuftGeometry(): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []

  const angles = [0, Math.PI / 2.2, -Math.PI / 3.5]
  for (const rotY of angles) {
    const plane = new THREE.PlaneGeometry(1.15, 0.95)
    plane.rotateY(rotY)
    plane.rotateX(0.18)
    const nonIndexed = plane.toNonIndexed()
    const p = nonIndexed.getAttribute('position')
    const n = nonIndexed.getAttribute('normal')
    const u = nonIndexed.getAttribute('uv')
    for (let i = 0; i < p.count; i++) {
      positions.push(p.getX(i), p.getY(i), p.getZ(i))
      normals.push(n.getX(i), n.getY(i), n.getZ(i))
      uvs.push(u.getX(i), u.getY(i))
    }
    plane.dispose()
    nonIndexed.dispose()
  }

  const geom = new THREE.BufferGeometry()
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  return geom
}

const SCRATCH_DUMMY = new THREE.Object3D()
const SCRATCH_TUFT = new THREE.Object3D()
const SCRATCH_TREE_MAT = new THREE.Matrix4()
const SCRATCH_TUFT_MAT = new THREE.Matrix4()

/**
 * Realistic instanced architectural trees (multi-branch skeletons + irregular
 * alpha-cutout botanical foliage cards) and continuous receding left-horizon landscape.
 */
export function Landscape({ progressRef }: LandscapeProps) {
  const groupRef = useRef<THREE.Group>(null)
  const trunkInstancedRef = useRef<THREE.InstancedMesh>(null)
  const foliageInstancedRef = useRef<THREE.InstancedMesh>(null)
  const lastRevealRef = useRef(-1)

  const trunkGeom = useMemo(() => createTreeSkeletonGeometry(), [])
  const tuftGeom = useMemo(() => createCrossedTuftGeometry(), [])
  const leafTex = useMemo(() => createLeafClusterTexture(), [])

  const barkMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#17191d',
        roughness: 0.9,
        metalness: 0.06,
      }),
    [],
  )

  const foliageMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: leafTex,
        alphaTest: 0.38,
        side: THREE.DoubleSide,
        roughness: 0.88,
        metalness: 0.05,
        envMapIntensity: 0.65,
      }),
    [leafTex],
  )

  const totalTufts = TREE_PLACEMENTS.length * FOLIAGE_TUFT_OFFSETS.length

  useEffect(() => {
    // Seed varied dark botanical charcoal tints per foliage tuft instance
    const foliageMesh = foliageInstancedRef.current
    if (foliageMesh) {
      const color = new THREE.Color()
      for (let t = 0; t < TREE_PLACEMENTS.length; t++) {
        for (let k = 0; k < FOLIAGE_TUFT_OFFSETS.length; k++) {
          const idx = t * FOLIAGE_TUFT_OFFSETS.length + k
          const shade = 0.72 + (((t * 17 + k * 31) % 10) / 10) * 0.48
          color.setRGB(shade, shade * 1.02, shade * 1.05)
          foliageMesh.setColorAt(idx, color)
        }
      }
      if (foliageMesh.instanceColor) {
        foliageMesh.instanceColor.needsUpdate = true
      }
    }

    return () => {
      trunkGeom.dispose()
      tuftGeom.dispose()
      leafTex.dispose()
      barkMat.dispose()
      foliageMat.dispose()
    }
  }, [trunkGeom, tuftGeom, leafTex, barkMat, foliageMat])

  useFrame(() => {
    const p = progressRef.current
    if (!p || !groupRef.current) return

    const reveal = THREE.MathUtils.smoothstep(p.completion, 0.15, 1.0)
    groupRef.current.visible = reveal > 0.01
    if (reveal <= 0.01) return

    // Update instanced transforms in-place around each tree's own base only when reveal changes
    if (Math.abs(reveal - lastRevealRef.current) > 0.002) {
      lastRevealRef.current = reveal
      const growScale = THREE.MathUtils.lerp(0.65, 1.0, reveal)

      const trunkMesh = trunkInstancedRef.current
      const foliageMesh = foliageInstancedRef.current
      if (!trunkMesh || !foliageMesh) return

      for (let t = 0; t < TREE_PLACEMENTS.length; t++) {
        const tree = TREE_PLACEMENTS[t]
        SCRATCH_DUMMY.position.set(tree.pos[0], tree.pos[1], tree.pos[2])
        SCRATCH_DUMMY.rotation.set(0, tree.rotY, 0)
        SCRATCH_DUMMY.scale.set(
          tree.scaleXZ * growScale,
          tree.scaleY * growScale,
          tree.scaleXZ * growScale,
        )
        SCRATCH_DUMMY.updateMatrix()
        trunkMesh.setMatrixAt(t, SCRATCH_DUMMY.matrix)
        SCRATCH_TREE_MAT.copy(SCRATCH_DUMMY.matrix)

        for (let k = 0; k < FOLIAGE_TUFT_OFFSETS.length; k++) {
          const tuft = FOLIAGE_TUFT_OFFSETS[k]
          SCRATCH_TUFT.position.set(...tuft.pos)
          SCRATCH_TUFT.rotation.set(...tuft.rot)
          SCRATCH_TUFT.scale.setScalar(tuft.scale)
          SCRATCH_TUFT.updateMatrix()

          SCRATCH_TUFT_MAT.multiplyMatrices(SCRATCH_TREE_MAT, SCRATCH_TUFT.matrix)
          foliageMesh.setMatrixAt(t * FOLIAGE_TUFT_OFFSETS.length + k, SCRATCH_TUFT_MAT)
        }
      }

      trunkMesh.instanceMatrix.needsUpdate = true
      foliageMesh.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <group ref={groupRef} name="Landscape">
      {/* Instanced multi-branch tree skeletons */}
      <instancedMesh
        ref={trunkInstancedRef}
        args={[trunkGeom, barkMat, TREE_PLACEMENTS.length]}
        castShadow
      />

      {/* Instanced organic botanical foliage tuft cards */}
      <instancedMesh
        ref={foliageInstancedRef}
        args={[tuftGeom, foliageMat, totalTufts]}
        castShadow
      />

      {/* Upper-right architectural terrace planter curbs */}
      <mesh position={[13.0, 5.72, 2.0]} receiveShadow>
        <boxGeometry args={[6.2, 0.22, 1.25]} />
        <meshStandardMaterial color="#18191d" roughness={0.6} metalness={0.35} />
      </mesh>

      {/* Distant low-profile left shoreline landforms & campus continuity (fading softly into fog) */}
      <mesh position={[-52, 0.9, -6.5]} receiveShadow>
        <boxGeometry args={[52, 1.8, 12]} />
        <meshStandardMaterial color="#0d0e12" roughness={0.85} metalness={0.15} />
      </mesh>
      <mesh position={[-36.5, 1.8, -2.5]} receiveShadow>
        <boxGeometry args={[12, 3.6, 4.6]} />
        <meshStandardMaterial color="#101216" roughness={0.65} metalness={0.35} />
      </mesh>
      <mesh position={[-48.0, 1.4, -3.4]} receiveShadow>
        <boxGeometry args={[10, 2.8, 4.4]} />
        <meshStandardMaterial color="#0e1014" roughness={0.7} metalness={0.3} />
      </mesh>
      <mesh position={[-60.0, 1.1, -4.2]} receiveShadow>
        <boxGeometry args={[12, 2.2, 4.2]} />
        <meshStandardMaterial color="#0c0d11" roughness={0.75} metalness={0.25} />
      </mesh>
    </group>
  )
}
