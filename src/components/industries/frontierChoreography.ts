import type { Vector2 } from 'three'

/**
 * Pure pose & formation engine for the AINTRIX Frontier Industries
 * scroll-driven 3D choreography.
 *
 * All 18 persistent cards move through one continuous 13-knot timeline:
 *   Each industry opens with a LARGE cinematic hero image introduction (Stage A),
 *   then physically transforms into its signature large-scale 3D formation (Stage B),
 *   then reorganizes smoothly into the next industry's introduction (Stage C).
 *
 * Sequence:
 *   00: 01 Intro (large)   → 01: 01 Curved Carousel
 *   02: 02 Intro (large)   → 03: 02 Orbital Ring
 *   04: 03 Intro (large)   → 05: 03 Architectural 3D Grid
 *   06: 04 Intro (large)   → 07: 04 Vertical Cylindrical Roll
 *   08: 05 Intro (large)   → 09: 05 Floating 3D Card Field
 *   10: 06 Intro (large)   → 11: 06 Masked Reveal + Depth Trail
 *   12: 06 Compact Large Deck (natural release into next section)
 */

export const CARD_COUNT = 18

/** Maps each persistent card index [0..17] to one of the 6 industry image indices [0..5]. */
export const CARD_INDUSTRY_MAP: readonly number[] = [
  0, 1, 2, 3, 4, 5,
  1, 2, 3, 4, 5, 0,
  2, 3, 4, 5, 0, 1,
]

/** Timeline stops when clicking an industry row on the left (lands on its signature Stage B peak). */
export const INDUSTRY_STOPS = [0.055, 0.22, 0.39, 0.56, 0.73, 0.89] as const

/** 13 continuous knots spanning [0, 1]. */
const KNOTS = [
  0.00, // 0: 01 Intro (large Sustainable food systems)
  0.08, // 1: 01 Curved horizontal carousel
  0.17, // 2: 02 Intro (large Logistics & trade)
  0.25, // 3: 02 Rotating orbital ring
  0.34, // 4: 03 Intro (large Robotics & automation)
  0.42, // 5: 03 Dynamic architectural 3D grid
  0.51, // 6: 04 Intro (large Fashion & apparel)
  0.59, // 7: 04 Vertical cylindrical roll
  0.68, // 8: 05 Intro (large Artificial intelligence)
  0.76, // 9: 05 Dispersed 3D floating card field
  0.84, // 10: 06 Intro (large Semiconductor technology)
  0.91, // 11: 06 Layered reveal + diagonal depth trail
  0.985, // 12: 06 Compact large deck
] as const

export interface CardPose {
  x: number
  y: number
  z: number
  rx: number
  ry: number
  rz: number
  sx: number
  sy: number
  bendY: number
  bendX: number
  opacity: number
  light: number
  maskX: number
  sheen: number
  depthBias: number
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smooth = (v: number) => {
  const t = clamp01(v)
  return t * t * (3 - 2 * t)
}
const smoother = (v: number) => {
  const t = clamp01(v)
  return t * t * t * (t * (t * 6 - 15) + 10)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return s - Math.floor(s)
}

// Rich architectural 3D field coordinates inspired by the uploaded Fields reference
// Camera sits at z ≈ 6.1 so these fill the entire right half generously
const FIELD_COORDS: ReadonlyArray<[number, number, number, number, number, number, number]> = [
  [-1.62, 1.05, -0.7, 0.08, 0.16, -0.05, 1.24],
  [1.72, 1.15, -1.2, -0.10, -0.18, 0.05, 1.18],
  [-1.78, -0.98, -0.4, -0.06, 0.14, 0.04, 1.28],
  [1.78, -1.08, -0.9, 0.07, -0.15, -0.04, 1.22],
  [0.0, 0.0, 0.95, 0.0, 0.0, 0.0, 1.92], // Hero: 05 AI focal card
  [0.08, 1.56, -1.7, 0.11, -0.06, 0.02, 1.08],
  [-0.95, -1.42, -1.4, 0.09, 0.12, -0.04, 1.12],
  [0.98, -1.48, -2.0, -0.10, -0.14, 0.05, 0.98],
  [-2.75, 0.35, -2.6, 0.04, 0.22, -0.03, 0.86],
  [2.78, 0.24, -2.4, -0.05, -0.24, 0.04, 0.88],
  [-1.08, 1.95, -3.5, 0.14, 0.10, 0.03, 0.68],
  [1.25, 1.88, -3.7, -0.12, -0.12, -0.02, 0.64],
  [-2.35, 1.55, -4.4, 0.06, 0.18, 0.05, 0.52],
  [2.42, -1.42, -4.2, -0.08, -0.20, -0.04, 0.54],
  [0.05, -1.85, -3.3, -0.12, 0.04, 0.02, 0.72],
  [-1.92, -1.68, -3.9, 0.05, 0.11, -0.03, 0.58],
  [2.05, 1.52, -4.6, -0.06, -0.13, 0.04, 0.48],
  [-3.15, -0.62, -4.8, 0.10, 0.20, -0.05, 0.46],
]

// Grid cell layout (inspired by uploaded Grids reference — fills the whole stage!)
const GRID_SLOTS: readonly number[] = [
  0, 1, 5, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17,
]

function getGridCell(cardIndex: number): [number, number] {
  const slot = GRID_SLOTS[cardIndex]
  const col = slot % 4
  const row = Math.floor(slot / 4)
  return [col - 1.5, 1.15 - row * 0.88]
}

function emptyPose(): CardPose {
  return {
    x: 0,
    y: 0,
    z: 0,
    rx: 0,
    ry: 0,
    rz: 0,
    sx: 1,
    sy: 1,
    bendY: 0,
    bendX: 0,
    opacity: 1,
    light: 1,
    maskX: 0,
    sheen: 0.5,
    depthBias: 0,
  }
}

/**
 * Stage A — LARGE CINEMATIC IMAGE INTRODUCTION shared structure:
 * The active industry's primary image fills almost the entire right half of the viewport,
 * while companion cards sit cleanly tucked behind at subtle layered depths ready to erupt
 * into Stage B without any fade-cut or abrupt replacement.
 */
function evalIntro(heroIdx: number, i: number, localT: number, out: CardPose): void {
  const isHero = i === heroIdx
  const drift = localT - 0.5
  if (isHero) {
    out.x = 0.0
    out.y = -drift * 0.04
    out.z = 1.18 + Math.sin(clamp01(localT + 0.5) * Math.PI) * 0.18
    out.rx = -drift * 0.035
    out.ry = drift * 0.06
    out.rz = 0
    out.sx = 3.55
    out.sy = 3.05
    out.bendY = heroIdx === 0 ? 0.07 : 0
    out.bendX = heroIdx === 3 ? 0.06 : 0
    out.opacity = 1
    out.light = 1.06
    out.maskX = 0
    out.sheen = 0.25 + localT * 0.65
    out.depthBias = 0.35
    return
  }

  const rank = ((i - heroIdx + CARD_COUNT) % CARD_COUNT)
  const visibleBack = rank <= 5
  const side = rank % 2 === 0 ? 1 : -1
  out.x = side * (0.28 + Math.min(rank, 5) * 0.16)
  out.y = (rank % 3 - 1) * 0.18
  out.z = 0.62 - rank * 0.28
  out.rx = side * 0.02
  out.ry = -side * (0.06 + rank * 0.015)
  out.rz = side * rank * 0.018
  out.sx = 2.65 - Math.min(rank, 8) * 0.08
  out.sy = 2.35 - Math.min(rank, 8) * 0.06
  out.bendY = 0
  out.bendX = 0
  out.opacity = visibleBack ? clamp01(0.75 - rank * 0.12) : 0
  out.light = visibleBack ? clamp01(0.55 - rank * 0.08) : 0
  out.maskX = 0
  out.sheen = 0.5
  out.depthBias = -rank * 0.02
}

/**
 * Evaluates any of the 13 continuous states.
 */
function evalStage(stage: number, i: number, localT: number, out: CardPose): void {
  const n = CARD_COUNT
  switch (stage) {
    // ── Even stages: Large cinematic introductions (Stage A)
    case 0:
      evalIntro(0, i, localT, out)
      return
    case 2:
      evalIntro(1, i, localT, out)
      return
    case 4:
      evalIntro(2, i, localT, out)
      return
    case 6:
      evalIntro(3, i, localT, out)
      return
    case 8:
      evalIntro(4, i, localT, out)
      return
    case 10:
      evalIntro(5, i, localT, out)
      return

    // ── 01 (B): HUGE CURVED HORIZONTAL 3D CAROUSEL
    case 1: {
      const heroIdx = 0
      const rel = ((i - heroIdx + n + n / 2) % n) - n / 2
      const spin = -localT * 0.58
      const step = (Math.PI * 2) / 14
      const angle = rel * step + spin
      const R = 3.25
      const facing = Math.cos(angle)
      const isHero = i === heroIdx
      const prominence = isHero ? 1 : 0

      out.x = R * Math.sin(angle)
      out.y = Math.sin(angle * 2 + 0.35) * 0.14 * (1 - prominence)
      out.z = R * (facing - 1) + 1.15 + prominence * 0.25
      out.rx = 0
      out.ry = angle
      out.rz = 0
      out.sx = isHero ? 2.45 : 1.72
      out.sy = isHero ? 2.75 : 2.28
      out.bendY = isHero ? 0.30 : 0.44
      out.bendX = 0
      out.opacity = clamp01(0.18 + 0.82 * Math.pow((facing + 1) * 0.5, 1.2))
      out.light = isHero
        ? 1.05
        : 0.22 + 0.80 * Math.pow((facing + 1) * 0.5, 1.75)
      out.maskX = 0
      out.sheen = 0.52 + Math.sin(angle) * 0.9
      out.depthBias = isHero ? 0.22 : 0
      return
    }

    // ── 02 (B): HUGE ORBITAL RADIAL RING
    case 3: {
      const heroIdx = 1
      const ringCount = 14
      const rel = ((i - heroIdx + n + n / 2) % n) - n / 2
      const angle = (rel / ringCount) * Math.PI * 2 + localT * 0.88
      const isHero = i === heroIdx
      const inRing = Math.abs(rel) <= 7
      const rx = 2.02
      const ry = 1.62

      out.x = rx * Math.sin(angle)
      out.y = ry * Math.cos(angle)
      out.z = (isHero ? 1.02 : 0.05) + Math.cos(angle) * 0.58
      out.rx = -Math.cos(angle) * 0.14
      out.ry = -Math.sin(angle) * 0.24
      out.rz = -angle * 0.92
      out.sx = isHero ? 2.15 : 1.22
      out.sy = isHero ? 1.65 : 1.48
      out.bendY = isHero ? 0.06 : 0.14
      out.bendX = 0
      out.opacity = inRing ? (isHero ? 1 : 0.84 + 0.16 * ((Math.cos(angle) + 1) * 0.5)) : 0
      out.light = inRing ? (isHero ? 1.08 : 0.40 + 0.55 * ((Math.cos(angle) + 1) * 0.5)) : 0
      out.maskX = 0
      out.sheen = 0.35 + Math.cos(angle) * 0.6
      out.depthBias = isHero ? 0.24 : 0
      return
    }

    // ── 03 (B): HUGE DYNAMIC ARCHITECTURAL 3D GRID
    case 5: {
      const heroIdx = 2
      const isHero = i === heroIdx
      const [col, row] = getGridCell(i)
      const pulse = Math.sin(clamp01(localT + 0.5) * Math.PI)
      const layer = ((i * 5) % 3) - 1
      const gapX = 1.56
      const gapY = 1.38

      if (isHero) {
        out.x = 0.42
        out.y = 0.18
        out.z = 1.15 + pulse * 0.42
        out.rx = (0.5 - localT) * 0.06
        out.ry = (localT - 0.5) * 0.10
        out.rz = 0
        out.sx = 2.55 + pulse * 0.16
        out.sy = 2.25 + pulse * 0.14
        out.bendY = 0
        out.bendX = 0
        out.opacity = 1
        out.light = 1.1
        out.maskX = 0
        out.sheen = 0.22 + localT * 0.72
        out.depthBias = 0.28
        return
      }

      out.x = col * gapX + (localT - 0.5) * 0.12
      out.y = row * gapY + (localT - 0.5) * (col % 2 === 0 ? 0.18 : -0.18)
      out.z = -0.35 + layer * 0.48 - Math.abs(col) * 0.16
      out.rx = row * 0.04
      out.ry = -col * 0.055
      out.rz = 0
      out.sx = 1.48
      out.sy = 1.32
      out.bendY = 0
      out.bendX = 0
      out.opacity = clamp01(0.55 + 0.45 * (1 - Math.abs(row) * 0.28))
      out.light = clamp01(0.38 + 0.60 * (1 - Math.abs(col) * 0.20) + layer * 0.08)
      out.maskX = 0
      out.sheen = 0.45 + col * 0.14
      out.depthBias = layer * 0.02
      return
    }

    // ── 04 (B): HUGE VERTICAL CYLINDRICAL ROLL
    case 7: {
      const heroIdx = 3
      const visibleCount = 6
      const rel = ((i - heroIdx + n + n / 2) % n) - n / 2
      const spin = -localT * 1.12
      const step = (Math.PI * 2) / visibleCount
      const angle = rel * step + spin
      const R = 2.02
      const facing = Math.cos(angle)
      const isHero = i === heroIdx
      const inDrum = Math.abs(rel) < 4

      out.x = 0.0
      out.y = R * Math.sin(angle)
      out.z = R * (facing - 1) + 1.15 + (inDrum ? 0 : -1.5)
      out.rx = -angle
      out.ry = 0
      out.rz = 0
      out.sx = 3.22
      out.sy = 2.08
      out.bendY = 0
      out.bendX = 0.86 // Genuine vertical cylindrical drum curvature!
      out.opacity = inDrum
        ? clamp01(0.15 + 0.85 * Math.pow(Math.max(0, (facing + 0.35) / 1.35), 1.15))
        : 0
      out.light = inDrum
        ? 0.28 + 0.82 * Math.pow(Math.max(0, (facing + 0.25) / 1.25), 1.45)
        : 0
      out.maskX = 0
      out.sheen = 0.5 + Math.sin(angle) * 0.92
      out.depthBias = isHero ? 0.22 : 0
      return
    }

    // ── 05 (B): HUGE DISPERSED 3D FLOATING CARD FIELD
    case 9: {
      const heroIdx = 4
      const isHero = i === heroIdx
      const [fx, fy, fz, frx, fry, frz, fs] = FIELD_COORDS[i]
      const drift = localT - 0.5
      const wobble = hash(i + 1) * Math.PI * 2

      if (isHero) {
        out.x = 0.0
        out.y = -drift * 0.08
        out.z = fz + localT * 0.26
        out.rx = 0
        out.ry = drift * 0.08
        out.rz = 0
        out.sx = 2.28
        out.sy = 2.02
        out.bendY = 0
        out.bendX = 0
        out.opacity = 1
        out.light = 1.08
        out.maskX = 0
        out.sheen = 0.3 + localT * 0.65
        out.depthBias = 0.3
        return
      }

      const parallax = 0.8 + hash(i + 31) * 1.1
      out.x = fx * (1 + drift * 0.16)
      out.y = fy + drift * (i % 2 === 0 ? 0.36 : -0.32) + Math.sin(wobble + localT * 2.1) * 0.06
      out.z = fz + drift * parallax * 1.15
      out.rx = frx + drift * 0.14
      out.ry = fry + drift * 0.20
      out.rz = frz
      out.sx = fs * 1.24
      out.sy = fs * 1.38
      out.bendY = 0
      out.bendX = 0
      out.opacity = clamp01(0.38 + 0.62 * (1 + out.z / 6.2))
      out.light = clamp01(0.32 + 0.70 * (1 + out.z / 6.0))
      out.maskX = 0
      out.sheen = 0.5 + drift * 0.5
      out.depthBias = 0
      return
    }

    // ── 06 (B): LAYERED REVEAL & DIAGONAL DEPTH TRAILS
    case 11: {
      const heroIdx = 5
      const isHero = i === heroIdx
      const trailIdx = isHero ? 0 : ((i - heroIdx + n) % n)
      const activeTrail = trailIdx < 10

      if (isHero) {
        out.x = 0.44 - localT * 0.14
        out.y = -0.02
        out.z = 1.35
        out.rx = 0
        out.ry = -0.13 * (1 - localT * 0.35)
        out.rz = -0.025
        out.sx = 2.75
        out.sy = 2.55
        out.bendY = 0
        out.bendX = 0
        out.opacity = 1
        out.light = 1.08
        // Progressive shader mask reveal wipe
        out.maskX = (1 - smoother(clamp01((localT + 0.1) * 1.35))) * 0.54
        out.sheen = 0.2 + localT * 0.8
        out.depthBias = 0.32
        return
      }

      const d = trailIdx
      out.x = 0.36 - d * 0.46
      out.y = -0.02 + d * 0.22
      out.z = 1.08 - d * 0.46
      out.rx = 0.01 * d
      out.ry = -0.16 - d * 0.022
      out.rz = -0.032 * Math.min(d, 7)
      out.sx = Math.max(1.22, 2.38 - d * 0.09)
      out.sy = Math.max(1.12, 2.18 - d * 0.08)
      out.bendY = 0
      out.bendX = 0
      out.opacity = activeTrail ? clamp01(0.95 - d * 0.08) : 0
      out.light = activeTrail ? clamp01(0.88 - d * 0.075) : 0
      out.maskX = 0
      out.sheen = 0.55
      out.depthBias = -d * 0.02
      return
    }

    // ── 06 (C): LARGE COMPACT OVERLAPPING DECK (clean release)
    default: {
      const heroIdx = 5
      const isHero = i === heroIdx
      const rank = isHero ? 0 : ((i - heroIdx + n) % n)
      const visible = rank < 8
      const spread = 1 - clamp01(localT) * 0.18

      out.x = -rank * 0.165 * spread + 0.48
      out.y = rank * 0.042 * spread - 0.04
      out.z = 1.42 - rank * 0.14
      out.rx = 0.015
      out.ry = -0.065 - rank * 0.018
      out.rz = -rank * 0.046 * spread + 0.038
      out.sx = 2.86 - rank * 0.048
      out.sy = 2.62 - rank * 0.042
      out.bendY = 0
      out.bendX = 0
      out.opacity = visible ? clamp01(1 - rank * 0.09) : 0
      out.light = isHero ? 1.1 : visible ? clamp01(0.86 - rank * 0.09) : 0
      out.maskX = 0
      out.sheen = isHero ? 0.35 + localT * 0.45 : 0.62
      out.depthBias = isHero ? 0.34 : -rank * 0.02
    }
  }
}

const poseA = emptyPose()
const poseB = emptyPose()

/**
 * Evaluates a persistent card's smoothly blended pose at global progress `p` in [0, 1].
 * Returns the synchronized active industry index [0..5].
 */
export function evaluateCardPose(i: number, p: number, out: CardPose): number {
  const clamped = clamp01(p)
  let seg = 0
  while (seg < KNOTS.length - 2 && clamped > KNOTS[seg + 1]) {
    seg++
  }

  const start = KNOTS[seg]
  const end = KNOTS[seg + 1]
  const phase = clamp01((clamped - start) / Math.max(0.0001, end - start))

  evalStage(seg, i, phase, poseA)
  evalStage(seg + 1, i, phase - 1, poseB)

  // Subtle stagger so cards visibly peel, travel, and morph instead of snapping together
  const staggerOffset = ((i * 5) % CARD_COUNT) * 0.011
  const mix = smoother((phase - 0.12 - staggerOffset) / 0.68)

  // Shortest angular paths to prevent spinning panels backwards
  let rxB = poseB.rx
  let ryB = poseB.ry
  let rzB = poseB.rz
  if (seg === 7 || seg === 6) {
    rxB += Math.PI * 2 * Math.round((poseA.rx - rxB) / (Math.PI * 2))
  }
  if (seg === 1 || seg === 0) {
    ryB += Math.PI * 2 * Math.round((poseA.ry - ryB) / (Math.PI * 2))
  }
  rzB += Math.PI * 2 * Math.round((poseA.rz - rzB) / (Math.PI * 2))

  // Curved orbital arc lift during transitions
  const arc = Math.sin(mix * Math.PI)
  const dir = i % 2 === 0 ? 1 : -1

  out.x = lerp(poseA.x, poseB.x, mix) + arc * dir * 0.16
  out.y = lerp(poseA.y, poseB.y, mix) + arc * 0.14 * (i % 3 === 0 ? -1 : 1)
  out.z = lerp(poseA.z, poseB.z, mix) + arc * 0.22 * (i < 6 ? 1 : -1)
  out.rx = lerp(poseA.rx, rxB, mix)
  out.ry = lerp(poseA.ry, ryB, mix)
  out.rz = lerp(poseA.rz, rzB, mix)
  out.sx = lerp(poseA.sx, poseB.sx, mix)
  out.sy = lerp(poseA.sy, poseB.sy, mix)
  out.bendY = lerp(poseA.bendY, poseB.bendY, mix)
  out.bendX = lerp(poseA.bendX, poseB.bendX, mix)
  out.opacity = lerp(poseA.opacity, poseB.opacity, mix)
  out.light = lerp(poseA.light, poseB.light, mix)
  out.maskX = lerp(poseA.maskX, poseB.maskX, mix)
  out.sheen = lerp(poseA.sheen, poseB.sheen, mix)
  out.depthBias = lerp(poseA.depthBias, poseB.depthBias, mix)

  // Synchronize active industry with its Stage A intro + Stage B formation
  if (clamped < 0.145) return 0
  if (clamped < 0.315) return 1
  if (clamped < 0.485) return 2
  if (clamped < 0.655) return 3
  if (clamped < 0.815) return 4
  return 5
}

/** Smooth continuous indicator position [0..5] for the left-side industry navigation. */
export function evaluateIndicatorPosition(p: number): number {
  const clamped = clamp01(p)
  const last = INDUSTRY_STOPS.length - 1
  if (clamped <= INDUSTRY_STOPS[0]) return 0
  if (clamped >= INDUSTRY_STOPS[last]) return last

  let i = 0
  while (i < last - 1 && clamped > INDUSTRY_STOPS[i + 1]) i++
  const span = INDUSTRY_STOPS[i + 1] - INDUSTRY_STOPS[i]
  const t = clamp01((clamped - INDUSTRY_STOPS[i]) / Math.max(0.0001, span))
  return i + smooth((t - 0.15) / 0.7)
}

export interface CardUniforms {
  photo: { value: unknown }
  crop: { value: Vector2 }
  light: { value: number }
  opacity: { value: number }
  sheen: { value: number }
  hover: { value: number }
  maskX: { value: number }
  bendX: { value: number }
  bendY: { value: number }
  cardAspect: { value: number }
}

export const CARD_VERTEX_SHADER = /* glsl */ `
  uniform float bendX;
  uniform float bendY;
  uniform float cardAspect;
  varying vec2 vUv;
  varying float vCurveShade;

  void main() {
    vUv = uv;
    vec3 pos = position;
    vCurveShade = 1.0;

    // Horizontal cylindrical curvature around Y-axis (Carousel)
    if (abs(bendY) > 0.0005) {
      float theta = (uv.x - 0.5) * bendY;
      float r = 1.0 / bendY;
      pos.x = sin(theta) * r;
      pos.z -= (1.0 - cos(theta)) * r;
      vCurveShade *= mix(0.84, 1.0, cos(theta));
    }

    // Vertical cylindrical curvature around X-axis (Rolls)
    if (abs(bendX) > 0.0005) {
      float phi = (uv.y - 0.5) * bendX;
      float r = 1.0 / bendX;
      pos.y = sin(phi) * r;
      pos.z -= (1.0 - cos(phi)) * r;
      vCurveShade *= mix(0.75, 1.0, cos(phi));
    }

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

export const CARD_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D photo;
  uniform vec2 crop;
  uniform float light;
  uniform float opacity;
  uniform float sheen;
  uniform float hover;
  uniform float maskX;
  uniform float cardAspect;
  varying vec2 vUv;
  varying float vCurveShade;

  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    if (opacity < 0.01) discard;
    if (vUv.x > 1.0 - maskX) discard;

    vec2 p = vUv - 0.5;
    vec2 scaledP = vec2(p.x * cardAspect, p.y);
    vec2 halfSize = vec2(0.5 * cardAspect, 0.5);
    float radius = 0.036;
    float edge = sdRoundBox(scaledP, halfSize, radius);
    if (edge > 0.0) discard;

    float alphaAA = 1.0 - smoothstep(-0.007, 0.0, edge);

    vec2 centeredUv = vec2(gl_FrontFacing ? p.x : -p.x, p.y) * crop + 0.5;
    vec3 tex = texture2D(photo, centeredUv).rgb;

    // Crisp monochrome tone grading with hover luminance lift
    float luma = dot(tex, vec3(0.299, 0.587, 0.114));
    luma = clamp((luma - 0.5) * (1.14 + hover * 0.08) + 0.5 + hover * 0.03, 0.0, 1.0);
    vec3 color = vec3(luma);

    // Sweeping glass specular highlight boosted subtly on hover
    float specBand = pow(max(0.0, 1.0 - abs(vUv.x + 0.28 * vUv.y - sheen) * 1.65), 5.5);
    color = color * light * vCurveShade + vec3(0.065 + hover * 0.065) * specBand * light;

    // Architectural hairline border + bright edge on progressive reveal mask
    float border = smoothstep(-0.012, -0.003, edge);
    float revealEdge = smoothstep(1.0 - maskX - 0.022, 1.0 - maskX, vUv.x) * step(0.005, maskX);
    color = mix(color, vec3(0.56 + hover * 0.34) * max(0.38, light), border * 0.78);
    color = mix(color, vec3(0.96), revealEdge * 0.9);

    gl_FragColor = vec4(color, opacity * alphaAA);
    #include <colorspace_fragment>
  }
`
