import * as THREE from 'three'
import { createInteriorWashTexture } from '@/components/scene/proceduralTextures'

export interface SharedGlassMaterials {
  interiorTex: THREE.CanvasTexture
  wallStandard: THREE.MeshStandardMaterial
  wallBright: THREE.MeshStandardMaterial
  ceilingStandard: THREE.MeshStandardMaterial
  ceilingBright: THREE.MeshStandardMaterial
  glass: THREE.MeshPhysicalMaterial
  mullion: THREE.MeshStandardMaterial
  interiorStructure: THREE.MeshStandardMaterial
}

let cachedMaterials: SharedGlassMaterials | null = null

/**
 * Shared singleton material pool for all EcosystemGlassBay instances.
 * Prevents compiling 40+ duplicate WebGL shaders and CanvasTextures.
 */
export function getSharedGlassMaterials(): SharedGlassMaterials {
  if (cachedMaterials) return cachedMaterials

  const interiorTex = createInteriorWashTexture()

  const wallStandard = new THREE.MeshStandardMaterial({
    color: '#b4b8c2',
    map: interiorTex,
    emissive: '#eff1f5',
    emissiveMap: interiorTex,
    emissiveIntensity: 0.45,
    roughness: 0.68,
    metalness: 0.08,
  })

  const wallBright = new THREE.MeshStandardMaterial({
    color: '#c2c6d0',
    map: interiorTex,
    emissive: '#f4f6fa',
    emissiveMap: interiorTex,
    emissiveIntensity: 0.62,
    roughness: 0.65,
    metalness: 0.08,
  })

  const ceilingStandard = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#f7f8fa',
    emissiveIntensity: 1.18,
    roughness: 0.25,
  })

  const ceilingBright = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#ffffff',
    emissiveIntensity: 1.5,
    roughness: 0.25,
  })

  const glass = new THREE.MeshPhysicalMaterial({
    color: '#14181f',
    roughness: 0.05,
    metalness: 0.16,
    ior: 1.52,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 2.35,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  })

  glass.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 viewDir = normalize(vViewPosition);
      float fresnel = pow(1.0 - clamp(abs(dot(normal, viewDir)), 0.0, 1.0), 2.8);
      outgoingLight += vec3(0.24) * fresnel;
      diffuseColor.a *= mix(0.22, 0.84, fresnel);
      #include <opaque_fragment>
      `,
    )
  }

  const mullion = new THREE.MeshStandardMaterial({
    color: '#32363f',
    roughness: 0.3,
    metalness: 0.76,
    envMapIntensity: 1.5,
  })

  const interiorStructure = new THREE.MeshStandardMaterial({
    color: '#1b1e24',
    roughness: 0.72,
    metalness: 0.22,
  })

  cachedMaterials = {
    interiorTex,
    wallStandard,
    wallBright,
    ceilingStandard,
    ceilingBright,
    glass,
    mullion,
    interiorStructure,
  }
  return cachedMaterials
}
