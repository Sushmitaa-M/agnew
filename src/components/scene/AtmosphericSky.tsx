import { Environment, Lightformer } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { BuildingAnimationProgress } from '@/animations/buildingTimeline'
import { ENVIRONMENT_CONFIG } from '@/components/scene/sceneConfig'

interface AtmosphericSkyProps {
  progressRef: React.RefObject<BuildingAnimationProgress>
}

function createBacklightHaloTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.5,
  )
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.92)')
  grad.addColorStop(0.35, 'rgba(235, 238, 244, 0.42)')
  grad.addColorStop(0.7, 'rgba(180, 185, 195, 0.12)')
  grad.addColorStop(1.0, 'rgba(10, 11, 14, 0.0)')

  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

/**
 * 360-degree charcoal cloudy sky dome, horizon-matched atmospheric haze,
 * architectural backlighting halos behind the tower & wings,
 * and procedural Environment Lightformers for realistic metal & glass reflections.
 */
export function AtmosphericSky({ progressRef }: AtmosphericSkyProps) {
  const skyMatRef = useRef<THREE.ShaderMaterial>(null)
  const towerHaloMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const wingHaloMatRef = useRef<THREE.MeshBasicMaterial>(null)

  const haloTex = useMemo(() => createBacklightHaloTexture(), [])

  useEffect(() => {
    return () => {
      haloTex.dispose()
    }
  }, [haloTex])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uReveal: { value: 0 },
    }),
    [],
  )

  useFrame((state) => {
    const p = progressRef.current
    if (!p) return

    const glowStrength = p.sceneReveal * (0.2 + p.completion * 0.8)
    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uTime.value = state.clock.elapsedTime
      skyMatRef.current.uniforms.uReveal.value = glowStrength
    }
    if (towerHaloMatRef.current) {
      towerHaloMatRef.current.opacity = glowStrength * 0.52
    }
    if (wingHaloMatRef.current) {
      wingHaloMatRef.current.opacity = glowStrength * 0.34
    }
  })

  return (
    <group name="AtmosphericSky">
      {/* Procedural monochrome environment map */}
      <Environment resolution={ENVIRONMENT_CONFIG.resolution} frames={ENVIRONMENT_CONFIG.frames}>
        <color attach="background" args={[ENVIRONMENT_CONFIG.background]} />
        {ENVIRONMENT_CONFIG.lightformers.map((lf, idx) => (
          <Lightformer
            key={idx}
            form="rect"
            intensity={lf.intensity}
            color={lf.color}
            scale={lf.scale}
            position={lf.position}
            rotation={lf.rotation}
          />
        ))}
      </Environment>

      {/* 360-degree wraparound cloudy charcoal sky dome */}
      <mesh position={[0, -6, 0]}>
        <sphereGeometry args={[175, 48, 32]} />
        <shaderMaterial
          ref={skyMatRef}
          side={THREE.BackSide}
          depthWrite={false}
          toneMapped
          uniforms={uniforms}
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
            uniform float uReveal;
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
              float horizonBand = 1.0 - smoothstep(0.0, 0.45, max(elev, 0.0));

              // Charcoal sky matched seamlessly at horizon to #0a0b0e fog
              vec3 zenith = vec3(0.008, 0.009, 0.012);
              vec3 horizonCol = vec3(0.018, 0.02, 0.025);
              vec3 base = mix(zenith, horizonCol, horizonBand);

              // Subtle drifting monochrome cloud strata
              float az = atan(dir.x, -dir.z);
              vec2 cloudUv = vec2(az * 2.4 + uTime * 0.006, elev * 4.5);
              float n = noise(cloudUv) * 0.65 + noise(cloudUv * 2.3 - vec2(uTime * 0.004, 0.0)) * 0.35;
              float clouds = smoothstep(0.36, 0.86, n) * smoothstep(0.02, 0.25, elev) * (1.0 - smoothstep(0.35, 0.8, elev));

              // Dramatic white backlight centered directly behind central tower (az=-0.65) & left wings (az=-0.89)
              float towerMask = exp(-pow((az + 0.64) * 3.2, 2.0)) * exp(-pow((elev - 0.19) * 5.0, 2.0));
              float wingMask = exp(-pow((az + 0.86) * 2.0, 2.0)) * exp(-pow((elev - 0.09) * 6.0, 2.0));
              float horizonMist = exp(-pow((elev - 0.03) * 11.0, 2.0)) * (0.4 + 0.6 * clouds);

              vec3 color = base;
              color += vec3(0.065) * clouds;
              color += vec3(0.045) * horizonMist * uReveal;
              color += vec3(0.42) * towerMask * uReveal;
              color += vec3(0.24) * wingMask * uReveal;

              gl_FragColor = vec4(color, 1.0);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }
          `}
        />
      </mesh>

      {/* Architectural backlight glow halos directly behind tower & stepped left wings */}
      <mesh position={[-3.0, 11.8, -14.5]} rotation={[0, 0.48, 0]}>
        <planeGeometry args={[34, 24]} />
        <meshBasicMaterial
          ref={towerHaloMatRef}
          map={haloTex}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[-16.0, 7.2, -11.5]} rotation={[0, 0.48, 0]}>
        <planeGeometry args={[32, 16]} />
        <meshBasicMaterial
          ref={wingHaloMatRef}
          map={haloTex}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  )
}
