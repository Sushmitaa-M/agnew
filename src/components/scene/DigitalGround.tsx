import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { BuildingAnimationProgress } from '@/animations/buildingTimeline'

interface DigitalGroundProps {
  progressRef: React.RefObject<BuildingAnimationProgress>
}

const PARTICLE_COUNT = 260

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

/**
 * Deep black digital ground with traveling monochrome light waves
 * and sparse atmospheric particles for Frame 01 -> Frame 04.
 */
export function DigitalGround({ progressRef }: DigitalGroundProps) {
  const waveMatRef = useRef<THREE.ShaderMaterial>(null)
  const particleMatRef = useRef<THREE.PointsMaterial>(null)

  const waveUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0 },
    }),
    [],
  )

  const particleGeometry = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const rx = seededRandom(i * 3 + 1)
      const ry = seededRandom(i * 3 + 2)
      const rz = seededRandom(i * 3 + 3)
      positions[i * 3] = (rx - 0.5) * 90
      positions[i * 3 + 1] = ry * 6 + 0.15
      positions[i * 3 + 2] = (rz - 0.5) * 75 + 8
    }
    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geom
  }, [])

  useEffect(() => {
    return () => {
      particleGeometry.dispose()
    }
  }, [particleGeometry])

  useFrame((state) => {
    const p = progressRef.current
    if (!p) return

    if (waveMatRef.current) {
      waveMatRef.current.uniforms.uTime.value = state.clock.elapsedTime
      // Waves are vivid during empty ground & foundation, then settle softly under the monument
      const settle = 1 - p.completion * 0.65
      waveMatRef.current.uniforms.uIntensity.value = p.ground * p.sceneReveal * settle
    }

    if (particleMatRef.current) {
      particleMatRef.current.opacity =
        p.ground * p.sceneReveal * (0.45 - p.completion * 0.22)
    }
  })

  return (
    <group name="DigitalGround">
      {/* Base obsidian ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial color="#050505" roughness={0.88} metalness={0.22} />
      </mesh>

      {/* Traveling white light wave shader surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.025, 0]}>
        <planeGeometry args={[140, 140]} />
        <shaderMaterial
          ref={waveMatRef}
          transparent
          depthWrite={false}
          uniforms={waveUniforms}
          vertexShader={`
            varying vec2 vWorldXZ;
            void main() {
              vec4 worldPos = modelMatrix * vec4(position, 1.0);
              vWorldXZ = worldPos.xz;
              gl_Position = projectionMatrix * viewMatrix * worldPos;
            }
          `}
          fragmentShader={`
            uniform float uTime;
            uniform float uIntensity;
            varying vec2 vWorldXZ;

            void main() {
              float dist = length(vWorldXZ - vec2(0.0, -2.0));
              float wave = sin(dist * 0.35 - uTime * 1.45);
              float ring = smoothstep(0.92, 1.0, wave) * exp(-dist * 0.024);

              // Subtle architectural micro-grid
              vec2 grid = abs(fract(vWorldXZ * 0.25 - 0.5) - 0.5) / fwidth(vWorldXZ * 0.25);
              float line = 1.0 - min(min(grid.x, grid.y), 1.0);
              float gridMask = line * 0.08 * exp(-dist * 0.022);

              float alpha = (ring * 0.26 + gridMask) * uIntensity;
              gl_FragColor = vec4(1.0, 1.0, 1.0, clamp(alpha, 0.0, 0.38));
            }
          `}
        />
      </mesh>

      {/* Sparse fine illuminated particles */}
      <points geometry={particleGeometry}>
        <pointsMaterial
          ref={particleMatRef}
          color="#FFFFFF"
          size={0.11}
          sizeAttenuation
          transparent
          opacity={0}
          depthWrite={false}
        />
      </points>
    </group>
  )
}
