export interface CardKeyframe {
  frame: number
  leftPct: number
  topPct: number
  widthPct: number
  heightPct: number
  rotateYDeg: number
  scale: number
  opacity: number
}

export interface CardTrackSample {
  sectorIndex: number
  leftPct: number
  topPct: number
  widthPct: number
  heightPct: number
  rotateYDeg: number
  scale: number
  opacity: number
}

interface SectorTrackSpec {
  endFrame: number
  keyframes: CardKeyframe[]
}

/**
 * Exact visual bounding tracks calibrated from frames 001–112 of the 1920x1080
 * monochrome chrome-spine glass carousel sequence.
 * Transition swaps happen strictly while card opacity is 0 between orbits.
 */
const SECTOR_TRACKS: SectorTrackSpec[] = [
  {
    endFrame: 15,
    keyframes: [
      { frame: 0, leftPct: 24.5, topPct: 22.5, widthPct: 40.5, heightPct: 50.0, rotateYDeg: -4, scale: 1, opacity: 1 },
      { frame: 3, leftPct: 22.0, topPct: 22.5, widthPct: 39.0, heightPct: 50.0, rotateYDeg: -8, scale: 0.99, opacity: 1 },
      { frame: 7, leftPct: 17.5, topPct: 22.5, widthPct: 36.0, heightPct: 50.0, rotateYDeg: -16, scale: 0.96, opacity: 0.85 },
      { frame: 11, leftPct: 12.5, topPct: 23.0, widthPct: 29.0, heightPct: 48.0, rotateYDeg: -28, scale: 0.92, opacity: 0 },
    ],
  },
  {
    endFrame: 37,
    keyframes: [
      { frame: 17, leftPct: 54.0, topPct: 23.0, widthPct: 33.0, heightPct: 49.0, rotateYDeg: 24, scale: 0.94, opacity: 0 },
      { frame: 20, leftPct: 47.5, topPct: 23.0, widthPct: 38.5, heightPct: 50.0, rotateYDeg: 14, scale: 0.98, opacity: 1 },
      { frame: 23, leftPct: 36.5, topPct: 23.0, widthPct: 42.5, heightPct: 50.5, rotateYDeg: 5, scale: 1, opacity: 1 },
      { frame: 27, leftPct: 27.5, topPct: 23.0, widthPct: 42.5, heightPct: 50.5, rotateYDeg: 0, scale: 1, opacity: 1 },
      { frame: 30, leftPct: 21.5, topPct: 23.0, widthPct: 40.0, heightPct: 50.0, rotateYDeg: -8, scale: 0.99, opacity: 1 },
      { frame: 35, leftPct: 12.5, topPct: 23.5, widthPct: 28.5, heightPct: 48.0, rotateYDeg: -28, scale: 0.92, opacity: 0 },
    ],
  },
  {
    endFrame: 53,
    keyframes: [
      { frame: 38, leftPct: 41.5, topPct: 22.5, widthPct: 38.0, heightPct: 50.0, rotateYDeg: 12, scale: 0.96, opacity: 0 },
      { frame: 41, leftPct: 37.5, topPct: 22.5, widthPct: 39.5, heightPct: 50.5, rotateYDeg: 4, scale: 1, opacity: 1 },
      { frame: 44, leftPct: 31.0, topPct: 22.5, widthPct: 41.0, heightPct: 50.5, rotateYDeg: 0, scale: 1, opacity: 1 },
      { frame: 48, leftPct: 20.5, topPct: 23.0, widthPct: 38.0, heightPct: 50.0, rotateYDeg: -12, scale: 0.97, opacity: 0.85 },
      { frame: 51, leftPct: 12.5, topPct: 23.5, widthPct: 28.5, heightPct: 48.0, rotateYDeg: -28, scale: 0.92, opacity: 0 },
    ],
  },
  {
    endFrame: 68,
    keyframes: [
      { frame: 54, leftPct: 40.5, topPct: 23.0, widthPct: 38.5, heightPct: 50.0, rotateYDeg: 12, scale: 0.96, opacity: 0 },
      { frame: 56, leftPct: 38.5, topPct: 23.0, widthPct: 39.0, heightPct: 50.0, rotateYDeg: 4, scale: 1, opacity: 1 },
      { frame: 59, leftPct: 30.5, topPct: 23.0, widthPct: 40.5, heightPct: 50.0, rotateYDeg: 0, scale: 1, opacity: 1 },
      { frame: 62, leftPct: 22.5, topPct: 23.0, widthPct: 39.0, heightPct: 50.0, rotateYDeg: -9, scale: 0.98, opacity: 0.9 },
      { frame: 66, leftPct: 12.5, topPct: 23.5, widthPct: 28.5, heightPct: 48.0, rotateYDeg: -26, scale: 0.92, opacity: 0 },
    ],
  },
  {
    endFrame: 81,
    keyframes: [
      { frame: 69, leftPct: 48.0, topPct: 23.0, widthPct: 37.0, heightPct: 50.0, rotateYDeg: 14, scale: 0.96, opacity: 0 },
      { frame: 72, leftPct: 38.5, topPct: 23.0, widthPct: 40.5, heightPct: 50.0, rotateYDeg: 4, scale: 1, opacity: 1 },
      { frame: 76, leftPct: 27.5, topPct: 23.0, widthPct: 41.5, heightPct: 50.0, rotateYDeg: 0, scale: 1, opacity: 1 },
      { frame: 79, leftPct: 16.5, topPct: 23.5, widthPct: 32.0, heightPct: 48.5, rotateYDeg: -20, scale: 0.94, opacity: 0 },
    ],
  },
  {
    endFrame: 112,
    keyframes: [
      { frame: 82, leftPct: 55.0, topPct: 24.0, widthPct: 33.5, heightPct: 49.5, rotateYDeg: 22, scale: 0.95, opacity: 0 },
      { frame: 84, leftPct: 50.5, topPct: 24.0, widthPct: 35.5, heightPct: 50.0, rotateYDeg: 16, scale: 0.98, opacity: 1 },
      { frame: 87, leftPct: 34.0, topPct: 23.0, widthPct: 39.5, heightPct: 50.0, rotateYDeg: 5, scale: 1, opacity: 1 },
      { frame: 90, leftPct: 27.2, topPct: 23.0, widthPct: 39.5, heightPct: 50.0, rotateYDeg: 0, scale: 1, opacity: 1 },
      { frame: 94, leftPct: 23.0, topPct: 23.0, widthPct: 38.5, heightPct: 50.0, rotateYDeg: -7, scale: 0.99, opacity: 1 },
      { frame: 98, leftPct: 13.0, topPct: 22.5, widthPct: 29.0, heightPct: 48.0, rotateYDeg: -26, scale: 0.93, opacity: 0 },
    ],
  },
]

/** Centered frame value [0..111] where each Frontier Industry plate rests flat center. */
export const INDUSTRY_SECTOR_CENTER_FRAMES = [0, 27, 44, 59, 76, 90] as const

export const STATIC_REDUCED_MOTION_CARD: CardTrackSample = {
  sectorIndex: 0,
  leftPct: 27.5,
  topPct: 23.0,
  widthPct: 42.5,
  heightPct: 50.5,
  rotateYDeg: 0,
  scale: 1,
  opacity: 1,
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function evaluateIndustryTrack(frameValue: number): CardTrackSample {
  const f = Math.max(0, Math.min(111, frameValue))
  let sectorIndex = SECTOR_TRACKS.length - 1
  for (let i = 0; i < SECTOR_TRACKS.length; i += 1) {
    if (f < SECTOR_TRACKS[i].endFrame) {
      sectorIndex = i
      break
    }
  }

  const keys = SECTOR_TRACKS[sectorIndex].keyframes
  if (f <= keys[0].frame) {
    return { sectorIndex, ...keys[0] }
  }
  const last = keys[keys.length - 1]
  if (f >= last.frame) {
    return { sectorIndex, ...last }
  }

  for (let i = 0; i < keys.length - 1; i += 1) {
    const a = keys[i]
    const b = keys[i + 1]
    if (f >= a.frame && f <= b.frame) {
      const span = Math.max(0.0001, b.frame - a.frame)
      const t = (f - a.frame) / span
      return {
        sectorIndex,
        leftPct: lerp(a.leftPct, b.leftPct, t),
        topPct: lerp(a.topPct, b.topPct, t),
        widthPct: lerp(a.widthPct, b.widthPct, t),
        heightPct: lerp(a.heightPct, b.heightPct, t),
        rotateYDeg: lerp(a.rotateYDeg, b.rotateYDeg, t),
        scale: lerp(a.scale, b.scale, t),
        opacity: lerp(a.opacity, b.opacity, t),
      }
    }
  }

  return { sectorIndex, ...last }
}
