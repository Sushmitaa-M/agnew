import * as THREE from 'three'

export interface LightformerSpec {
  position: [number, number, number]
  rotation?: [number, number, number]
  scale: [number, number, number]
  intensity: number
  color: string
}

export const RENDERER_CONFIG = {
  toneMapping: THREE.ACESFilmicToneMapping,
  toneMappingExposure: 1.08,
  dpr: [1, 1.5] as [number, number],
  backgroundColor: '#0a0b0e',
  fog: {
    color: '#0a0b0e',
    near: 48,
    far: 150,
  },
} as const

export const ENVIRONMENT_CONFIG = {
  resolution: 256,
  frames: 1,
  background: '#111318',
  lightformers: [
    // Front-left architectural softbox (direct mirror angle for +Z facade & tower fronts)
    {
      position: [-22, 10, 26] as [number, number, number],
      rotation: [0, Math.PI * 0.22, 0] as [number, number, number],
      scale: [36, 16, 1] as [number, number, number],
      intensity: 1.25,
      color: '#cfd6e0',
    },
    // Front-right key softbox illuminating +X side returns & glass Fresnel reflections
    {
      position: [22, 12, 24] as [number, number, number],
      rotation: [0, -Math.PI * 0.75, 0] as [number, number, number],
      scale: [38, 16, 1] as [number, number, number],
      intensity: 1.45,
      color: '#e2e6ee',
    },
    // Broad overhead diffused sky band
    {
      position: [-6, 22, 10] as [number, number, number],
      rotation: [Math.PI / 2.3, 0, 0] as [number, number, number],
      scale: [54, 24, 1] as [number, number, number],
      intensity: 1.15,
      color: '#d4dae2',
    },
    // Bright architectural rim strip behind tower & stepped wings
    {
      position: [-4, 14, -26] as [number, number, number],
      scale: [42, 18, 1] as [number, number, number],
      intensity: 3.1,
      color: '#ffffff',
    },
    // Left & right grazing rim strips for metallic panel edge highlights
    {
      position: [-28, 11, 4] as [number, number, number],
      rotation: [0, Math.PI / 2, 0] as [number, number, number],
      scale: [22, 24, 1] as [number, number, number],
      intensity: 1.65,
      color: '#e0e4ea',
    },
    {
      position: [28, 11, 6] as [number, number, number],
      rotation: [0, -Math.PI / 2, 0] as [number, number, number],
      scale: [22, 24, 1] as [number, number, number],
      intensity: 1.4,
      color: '#d6dce4',
    },
    // Subtle dark ground bounce
    {
      position: [0, -8, 0] as [number, number, number],
      rotation: [-Math.PI / 2, 0, 0] as [number, number, number],
      scale: [60, 60, 1] as [number, number, number],
      intensity: 0.22,
      color: '#2e323a',
    },
  ] satisfies LightformerSpec[],
} as const

export const LIGHTING_CONFIG = {
  hemisphere: {
    skyColor: '#d5dce6',
    groundColor: '#121418',
    intensity: 0.78,
  },
  keyDirectional: {
    position: [-20, 24, 20] as [number, number, number],
    intensity: 2.1,
    color: '#f7f9fc',
    shadowMapSize: 512,
    shadowBias: -0.0004,
    shadowNormalBias: 0.03,
  },
  frontRightFill: {
    position: [26, 14, 18] as [number, number, number],
    intensity: 0.42,
    color: '#dfe4ec',
  },
  backRimSpot: {
    position: [-4, 20, -24] as [number, number, number],
    target: [-3, 7, -2] as [number, number, number],
    intensity: 260,
    angle: 0.85,
    penumbra: 0.9,
    distance: 62,
    decay: 1.4,
    color: '#ffffff',
  },
  uplights: {
    tower: { position: [-2.0, 6.8, -0.4] as [number, number, number], intensity: 48, distance: 26 },
    facade: { position: [3.8, 5.4, 3.8] as [number, number, number], intensity: 30, distance: 20 },
    leftMid: { position: [-14.0, 4.4, 2.2] as [number, number, number], intensity: 34, distance: 26 },
    leftFar: { position: [-24.0, 3.6, 2.0] as [number, number, number], intensity: 26, distance: 24 },
    rightCorridor: { position: [12.8, 3.8, 1.8] as [number, number, number], intensity: 22, distance: 20 },
  },
} as const

export const MATERIAL_CONFIG = {
  brushedMetal: {
    color: '#30343c',
    roughness: 0.36,
    metalness: 0.64,
    clearcoat: 0.25,
    clearcoatRoughness: 0.38,
    envMapIntensity: 1.65,
  },
  darkPanel: {
    color: '#262930',
    roughness: 0.42,
    metalness: 0.58,
    envMapIntensity: 1.45,
  },
  trimHighlight: {
    color: '#505662',
    roughness: 0.26,
    metalness: 0.76,
    clearcoat: 0.42,
    clearcoatRoughness: 0.24,
    envMapIntensity: 1.9,
  },
  glass: {
    color: '#0f1318',
    roughness: 0.05,
    metalness: 0.14,
    ior: 1.52,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 2.5,
  },
  mullion: {
    color: '#2a2e35',
    roughness: 0.28,
    metalness: 0.78,
    envMapIntensity: 1.6,
  },
} as const

export const WATER_CONFIG = {
  color: '#2b2e35',
  resolution: 384,
  blur: [3, 12] as [number, number],
  mixBlur: 0.22,
  mixStrength: 2.6,
  roughness: 0.12,
  metalness: 0.68,
  mirror: 0.86,
  normalScale: [0.02, 0.075] as [number, number],
  pavement: {
    color: '#090a0d',
    roughness: 0.48,
    metalness: 0.18,
    envMapIntensity: 0.45,
  },
  plazaApron: {
    color: '#0c0d10',
    roughness: 0.58,
    metalness: 0.14,
    envMapIntensity: 0.4,
  },
} as const
