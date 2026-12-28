import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import {
  createLeafClusterTexture,
  createPaverTexture,
  createWaterRippleNormalMap,
} from '@/components/scene/proceduralTextures'

interface TreePlacement {
  pos: [number, number, number]
  scaleXZ: number
  scaleY: number
  rotY: number
}

// Natural multi-scale trees matching the reference: flanking wings, courtyard & rooftop terrace
const ECOSYSTEM_TREES: TreePlacement[] = [
  // Far-left plaza & shoreline
  { pos: [-23.5, 0, 4.8], scaleXZ: 0.92, scaleY: 0.96, rotY: 0.4 },
  { pos: [-19.8, 0, 5.4], scaleXZ: 0.78, scaleY: 0.84, rotY: 2.1 },
  { pos: [-16.2, 0, 7.6], scaleXZ: 0.68, scaleY: 0.72, rotY: 1.3 },
  // Central courtyard trees
  { pos: [-4.2, 0, 7.4], scaleXZ: 0.76, scaleY: 0.82, rotY: 3.1 },
  { pos: [12.4, 0, 7.6], scaleXZ: 0.72, scaleY: 0.78, rotY: 0.8 },
  // Right flank framing SHADOWS SPHERE
  { pos: [25.0, 0, 5.2], scaleXZ: 1.05, scaleY: 1.15, rotY: 1.8 },
  { pos: [27.4, 0, 4.4], scaleXZ: 0.88, scaleY: 0.94, rotY: 4.1 },
  { pos: [23.8, 0, 9.6], scaleXZ: 0.75, scaleY: 0.8, rotY: 2.7 },
  // Rooftop terrace planters above RYZEWORKS & connecting bridge
  { pos: [-13.5, 9.1, 4.2], scaleXZ: 0.45, scaleY: 0.48, rotY: 0.6 },
  { pos: [-11.5, 9.1, 4.0], scaleXZ: 0.42, scaleY: 0.45, rotY: 2.4 },
  { pos: [-5.6, 9.55, 2.8], scaleXZ: 0.46, scaleY: 0.5, rotY: 1.5 },
  { pos: [-3.2, 9.55, 2.6], scaleXZ: 0.42, scaleY: 0.45, rotY: 3.7 },
]

// Evenly spaced waterfront bollards matching the foreground reflection pool perimeter
const WATERFRONT_BOLLARDS: [number, number, number][] = [
  [-17.2, 0.28, 12.2],
  [-13.5, 0.28, 16.5],
  [-10.2, 0.28, 21.0],
  [-6.8, 0.28, 11.4],
  [-1.2, 0.28, 10.6],
  [5.4, 0.28, 10.6],
  [12.2, 0.28, 10.8],
  [18.8, 0.28, 11.8],
  [16.8, 0.28, 16.6],
  [19.2, 0.28, 21.2],
]

// Subtle human-scale figures (~1.75m tall) around the central pool edge, entrances & ramp
const HUMAN_FIGURES: { pos: [number, number, number]; rotY: number; scale: number }[] = [
  { pos: [-5.4, 0, 8.8], rotY: 0.2, scale: 0.96 },
  { pos: [-4.8, 0, 9.0], rotY: -0.15, scale: 0.94 },
  { pos: [-0.8, 0, 9.2], rotY: 0.1, scale: 0.98 },
  { pos: [-0.1, 0, 9.4], rotY: -0.25, scale: 0.95 },
  { pos: [0.6, 0, 9.1], rotY: 0.3, scale: 0.93 },
  { pos: [8.4, 0, 8.6], rotY: -0.1, scale: 0.96 },
  { pos: [9.1, 0, 8.8], rotY: 0.2, scale: 0.94 },
  { pos: [17.8, 0, 7.8], rotY: 0.05, scale: 0.95 },
]

const FOLIAGE_POCKETS: { pos: [number, number, number]; scale: number; rot: [number, number, number] }[] = [
  { pos: [0.0, 3.25, 0.0], scale: 1.05, rot: [0.15, 0.2, 0.1] },
  { pos: [-0.72, 2.7, 0.34], scale: 0.95, rot: [0.22, 1.1, -0.2] },
  { pos: [0.76, 2.78, -0.3], scale: 0.92, rot: [-0.2, 2.2, 0.18] },
  { pos: [0.24, 2.6, 0.72], scale: 0.88, rot: [0.3, 0.7, 0.22] },
  { pos: [-0.3, 2.85, -0.7], scale: 0.9, rot: [-0.25, 1.8, -0.15] },
  { pos: [-1.02, 2.28, -0.15], scale: 0.82, rot: [0.18, 2.7, 0.3] },
  { pos: [1.0, 2.34, 0.38], scale: 0.84, rot: [-0.15, 0.4, -0.28] },
  { pos: [-0.44, 3.1, 0.42], scale: 0.86, rot: [0.12, 1.5, 0.24] },
  { pos: [0.48, 3.14, -0.38], scale: 0.85, rot: [-0.22, 2.9, -0.12] },
  { pos: [-0.15, 3.48, -0.1], scale: 0.78, rot: [0.08, 2.5, 0.14] },
  { pos: [-0.54, 2.1, 0.54], scale: 0.74, rot: [-0.12, 2.0, 0.26] },
  { pos: [0.56, 2.16, 0.6], scale: 0.76, rot: [0.22, 1.3, -0.22] },
]

function appendLimb(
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
  geom.applyMatrix4(new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1)))

  const nonIdx = geom.toNonIndexed()
  const p = nonIdx.getAttribute('position')
  const n = nonIdx.getAttribute('normal')
  const u = nonIdx.getAttribute('uv')
  for (let i = 0; i < p.count; i++) {
    positions.push(p.getX(i), p.getY(i), p.getZ(i))
    normals.push(n.getX(i), n.getY(i), n.getZ(i))
    uvs.push(u.getX(i), u.getY(i))
  }
  geom.dispose()
  nonIdx.dispose()
}

function createSkeletonGeometry(): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []

  appendLimb(positions, normals, uvs, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.03, 1.15, 0.02), 0.11, 0.075, 7)
  appendLimb(positions, normals, uvs, new THREE.Vector3(0.03, 1.15, 0.02), new THREE.Vector3(-0.02, 2.25, -0.02), 0.075, 0.04, 6)
  appendLimb(positions, normals, uvs, new THREE.Vector3(-0.02, 2.25, -0.02), new THREE.Vector3(0, 3.1, 0.02), 0.04, 0.016, 5)

  const limbs: [THREE.Vector3, THREE.Vector3, number, number][] = [
    [new THREE.Vector3(0.02, 1.4, 0.01), new THREE.Vector3(-0.66, 2.3, 0.28), 0.045, 0.018],
    [new THREE.Vector3(-0.66, 2.3, 0.28), new THREE.Vector3(-0.98, 2.5, -0.08), 0.018, 0.008],
    [new THREE.Vector3(0.01, 1.6, 0), new THREE.Vector3(0.7, 2.45, -0.24), 0.042, 0.018],
    [new THREE.Vector3(0.7, 2.45, -0.24), new THREE.Vector3(0.96, 2.54, 0.3), 0.018, 0.008],
    [new THREE.Vector3(-0.01, 1.8, -0.01), new THREE.Vector3(0.2, 2.6, 0.68), 0.035, 0.015],
    [new THREE.Vector3(-0.02, 2.0, -0.02), new THREE.Vector3(-0.3, 2.8, -0.64), 0.032, 0.014],
    [new THREE.Vector3(0, 2.35, 0), new THREE.Vector3(-0.42, 3.05, 0.36), 0.022, 0.01],
    [new THREE.Vector3(0, 2.42, 0), new THREE.Vector3(0.44, 3.08, -0.34), 0.022, 0.01],
  ]
  for (const [s, e, rb, rt] of limbs) {
    appendLimb(positions, normals, uvs, s, e, rb, rt, 5)
  }

  const geom = new THREE.BufferGeometry()
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  return geom
}

function createFoliageCardGeometry(): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []

  const angles = [0, Math.PI / 2.2, -Math.PI / 3.4]
  for (const rotY of angles) {
    const plane = new THREE.PlaneGeometry(1.12, 0.92)
    plane.rotateY(rotY)
    plane.rotateX(0.18)
    const nonIdx = plane.toNonIndexed()
    const p = nonIdx.getAttribute('position')
    const n = nonIdx.getAttribute('normal')
    const u = nonIdx.getAttribute('uv')
    for (let i = 0; i < p.count; i++) {
      positions.push(p.getX(i), p.getY(i), p.getZ(i))
      normals.push(n.getX(i), n.getY(i), n.getZ(i))
      uvs.push(u.getX(i), u.getY(i))
    }
    plane.dispose()
    nonIdx.dispose()
  }

  const geom = new THREE.BufferGeometry()
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  return geom
}

/**
 * Campus environment faithfully reconstructing the waterfront plaza, cloudy sky,
 * architectural lighting, bollards, natural trees, and human scale from the reference.
 */
export function EcosystemEnvironment() {
  const skyMatRef = useRef<THREE.ShaderMaterial>(null)
  const trunkInstRef = useRef<THREE.InstancedMesh>(null)
  const foliageInstRef = useRef<THREE.InstancedMesh>(null)

  const paverTex = useMemo(() => createPaverTexture(), [])
  const rippleTex = useMemo(() => createWaterRippleNormalMap(), [])
  const leafTex = useMemo(() => createLeafClusterTexture(), [])
  const trunkGeom = useMemo(() => createSkeletonGeometry(), [])
  const tuftGeom = useMemo(() => createFoliageCardGeometry(), [])
  const rippleRef = useRef(rippleTex)

  const barkMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#121418',
        roughness: 0.9,
        metalness: 0.05,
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
        metalness: 0.04,
        envMapIntensity: 0.55,
      }),
    [leafTex],
  )

  const skyUniforms = useMemo(() => ({ uTime: { value: 0 } }), [])

  useEffect(() => {
    rippleRef.current = rippleTex

    const trunkMesh = trunkInstRef.current
    const foliageMesh = foliageInstRef.current
    if (trunkMesh && foliageMesh) {
      const dummy = new THREE.Object3D()
      const pocket = new THREE.Object3D()
      const treeMat = new THREE.Matrix4()
      const finalMat = new THREE.Matrix4()
      const color = new THREE.Color()

      ECOSYSTEM_TREES.forEach((tree, tIdx) => {
        dummy.position.set(...tree.pos)
        dummy.rotation.set(0, tree.rotY, 0)
        dummy.scale.set(tree.scaleXZ, tree.scaleY, tree.scaleXZ)
        dummy.updateMatrix()
        trunkMesh.setMatrixAt(tIdx, dummy.matrix)
        treeMat.copy(dummy.matrix)

        FOLIAGE_POCKETS.forEach((p, pIdx) => {
          pocket.position.set(...p.pos)
          pocket.rotation.set(...p.rot)
          pocket.scale.setScalar(p.scale)
          pocket.updateMatrix()
          finalMat.multiplyMatrices(treeMat, pocket.matrix)

          const instIdx = tIdx * FOLIAGE_POCKETS.length + pIdx
          foliageMesh.setMatrixAt(instIdx, finalMat)

          const shade = 0.58 + (((tIdx * 13 + pIdx * 29) % 10) / 10) * 0.42
          color.setRGB(shade, shade * 1.02, shade * 1.04)
          foliageMesh.setColorAt(instIdx, color)
        })
      })

      trunkMesh.instanceMatrix.needsUpdate = true
      foliageMesh.instanceMatrix.needsUpdate = true
      if (foliageMesh.instanceColor) {
        foliageMesh.instanceColor.needsUpdate = true
      }
    }

    return () => {
      paverTex.dispose()
      rippleTex.dispose()
      leafTex.dispose()
      trunkGeom.dispose()
      tuftGeom.dispose()
      barkMat.dispose()
      foliageMat.dispose()
    }
  }, [paverTex, rippleTex, leafTex, trunkGeom, tuftGeom, barkMat, foliageMat])

  useFrame((state, delta) => {
    rippleRef.current.offset.y += delta * 0.008
    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uTime.value = state.clock.elapsedTime
    }
  })

  return (
    <group name="EcosystemEnvironment">
      {/* Procedural monochrome environment map illuminating frontal & side graphite faces */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#14161c']} />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#e4e8f0"
          scale={[48, 18, 1]}
          position={[0, 12, 34]}
          rotation={[0, Math.PI, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.45}
          color="#d8dde6"
          scale={[44, 18, 1]}
          position={[-26, 14, 24]}
          rotation={[0, Math.PI * 0.25, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.35}
          color="#d8dde6"
          scale={[44, 18, 1]}
          position={[26, 14, 24]}
          rotation={[0, -Math.PI * 0.25, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.25}
          color="#d2d8e2"
          scale={[64, 26, 1]}
          position={[0, 26, 6]}
          rotation={[Math.PI / 2.2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#ffffff"
          scale={[52, 22, 1]}
          position={[0, 14, -28]}
        />
        <Lightformer
          form="rect"
          intensity={0.25}
          color="#262930"
          scale={[64, 64, 1]}
          position={[0, -8, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>

      {/* Monochrome cloudy sky dome */}
      <mesh position={[0, -4, 0]}>
        <sphereGeometry args={[145, 48, 32]} />
        <shaderMaterial
          ref={skyMatRef}
          side={THREE.BackSide}
          depthWrite={false}
          toneMapped
          uniforms={skyUniforms}
          vertexShader={`
            varying vec3 vWorldPos;
            void main() {
              vec4 wp = modelMatrix * vec4(position, 1.0);
              vWorldPos = wp.xyz;
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `}
          fragmentShader={`
            uniform float uTime;
            varying vec3 vWorldPos;

            float hash(vec2 p) {
              return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
            }

            float noise(vec2 p) {
              vec2 i = floor(p);
              vec2 f = fract(p);
              vec2 u = f * f * (3.0 - 2.0 * f);
              return mix(
                mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
                mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
                u.y
              );
            }

            void main() {
              vec3 dir = normalize(vWorldPos);
              float elev = clamp(dir.y, -0.1, 1.0);
              float horizonBand = 1.0 - smoothstep(0.0, 0.5, max(elev, 0.0));

              vec3 zenith = vec3(0.006, 0.007, 0.01);
              vec3 horizonCol = vec3(0.022, 0.024, 0.03);
              vec3 base = mix(zenith, horizonCol, horizonBand);

              float az = atan(dir.x, -dir.z);
              vec2 cloudUv = vec2(az * 2.8 + uTime * 0.005, elev * 4.6);
              float n = noise(cloudUv) * 0.65 + noise(cloudUv * 2.4 - vec2(uTime * 0.003, 0.0)) * 0.35;
              float clouds = smoothstep(0.32, 0.84, n) * smoothstep(0.01, 0.32, elev) * (1.0 - smoothstep(0.35, 0.85, elev));

              // Dramatic monochrome architectural backlighting behind the campus silhouette
              float towerGlow = exp(-pow(az * 1.65, 2.0)) * exp(-pow((elev - 0.16) * 4.2, 2.0));
              float shoulderGlow = exp(-pow(az * 0.95, 2.0)) * exp(-pow((elev - 0.07) * 6.8, 2.0));

              vec3 color = base;
              color += vec3(0.068) * clouds;
              color += vec3(0.34) * towerGlow;
              color += vec3(0.18) * shoulderGlow;

              gl_FragColor = vec4(color, 1.0);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }
          `}
        />
      </mesh>

      {/* Monochrome Architectural Lighting Setup */}
      <hemisphereLight args={['#dfe5ef', '#12141a', 0.92]} />
      <directionalLight
        position={[-20, 24, 24]}
        intensity={1.75}
        color="#f7f9fc"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-near={2}
        shadow-camera-far={95}
        shadow-camera-left={-36}
        shadow-camera-right={36}
        shadow-camera-top={26}
        shadow-camera-bottom={-8}
      />
      <directionalLight position={[22, 16, 22]} intensity={1.05} color="#e2e7f0" />
      <directionalLight position={[0, 14, -26]} intensity={1.65} color="#ffffff" />

      {/* Grazing upward architectural uplights creating the lower-to-upper luminance gradient */}
      <pointLight position={[1.2, 6.2, 5.2]} intensity={42} distance={22} decay={1.5} color="#ffffff" />
      <pointLight position={[-10.2, 2.4, 8.2]} intensity={36} distance={20} decay={1.5} color="#f5f7fa" />
      <pointLight position={[17.8, 6.2, 5.6]} intensity={44} distance={24} decay={1.5} color="#f5f7fa" />
      <pointLight position={[8.2, 2.4, 5.2]} intensity={34} distance={22} decay={1.5} color="#f5f7fa" />

      {/* Wet Architectural Stone Plaza Surrounding the Reflecting Pool (single-pass clearcoat PBR) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 10]} receiveShadow>
        <planeGeometry args={[150, 90]} />
        <meshPhysicalMaterial
          color="#16181e"
          roughness={0.28}
          metalness={0.32}
          clearcoat={0.65}
          clearcoatRoughness={0.2}
          envMapIntensity={1.45}
          roughnessMap={paverTex}
          bumpMap={paverTex}
          bumpScale={0.015}
        />
      </mesh>

      {/* Central Foreground Reflective Waterfront Basin (single MeshReflectorMaterial pass) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.2, 0.015, 20.5]}>
        <planeGeometry args={[28, 19.5]} />
        <MeshReflectorMaterial
          blur={[2, 8]}
          resolution={256}
          mixBlur={0.22}
          mixStrength={2.4}
          roughness={0.09}
          depthScale={0}
          color="#2c3038"
          metalness={0.72}
          mirror={0.86}
          normalMap={rippleTex}
          normalScale={new THREE.Vector2(0.02, 0.065)}
        />
      </mesh>

      {/* Pool Coping Curb Frame */}
      <mesh position={[1.2, 0.05, 10.75]} receiveShadow>
        <boxGeometry args={[28.4, 0.1, 0.3]} />
        <meshStandardMaterial color="#252830" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[-12.85, 0.05, 20.5]} receiveShadow>
        <boxGeometry args={[0.3, 0.1, 19.8]} />
        <meshStandardMaterial color="#252830" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[15.25, 0.05, 20.5]} receiveShadow>
        <boxGeometry args={[0.3, 0.1, 19.8]} />
        <meshStandardMaterial color="#252830" roughness={0.5} metalness={0.4} />
      </mesh>

      {/* Architectural Pathway Bollard Lights */}
      {WATERFRONT_BOLLARDS.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh castShadow>
            <cylinderGeometry args={[0.06, 0.07, 0.52, 8]} />
            <meshStandardMaterial color="#181a1f" roughness={0.35} metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.058, 0.058, 0.08, 8]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.6} />
          </mesh>
        </group>
      ))}

      {/* Instanced Natural Architectural Trees */}
      <instancedMesh
        ref={trunkInstRef}
        args={[trunkGeom, barkMat, ECOSYSTEM_TREES.length]}
        castShadow
      />
      <instancedMesh
        ref={foliageInstRef}
        args={[tuftGeom, foliageMat, ECOSYSTEM_TREES.length * FOLIAGE_POCKETS.length]}
        castShadow
      />

      {/* Subtle Human Scale Silhouettes */}
      {HUMAN_FIGURES.map((person, idx) => (
        <group
          key={idx}
          position={person.pos}
          rotation={[0, person.rotY, 0]}
          scale={person.scale}
        >
          <mesh position={[-0.08, 0.44, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.04, 0.88, 6]} />
            <meshStandardMaterial color="#0b0c0e" roughness={0.85} />
          </mesh>
          <mesh position={[0.08, 0.44, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.04, 0.88, 6]} />
            <meshStandardMaterial color="#0b0c0e" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.15, 0]} castShadow>
            <boxGeometry args={[0.34, 0.58, 0.18]} />
            <meshStandardMaterial color="#0d0e11" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.56, 0]} castShadow>
            <sphereGeometry args={[0.095, 8, 8]} />
            <meshStandardMaterial color="#0d0e11" roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
