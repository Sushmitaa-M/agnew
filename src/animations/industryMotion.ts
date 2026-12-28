// Positions are fractions of a card. Rotations are in degrees and depth in CSS pixels.
type Pose = [number, number, number, number, number, number, number]
export const stops = [0.055, 0.225, 0.395, 0.565, 0.735, 0.95]
const clamp = (v: number) => Math.max(0, Math.min(1, v))
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v))
const field: Pose[] = [
  [-.50, -.36, -180, 14, 18, -11, .39],
  [.46, -.38, -320, -18, -25, 9, .46],
  [-.51, .29, -80, -6, 14, 7, .36],
  [.51, .26, -120, 9, -26, -8, .42],
  [0, 0, 35, 0, 0, 0, .75],
  [.05, -.49, -415, 18, -9, 4, .32],
]

function formation(step: number, i: number, t: number): Pose {
  const d = (i - step + 9) % 6 - 3
  switch (step) {
    case 0: {
      const angle = d * .92 - t * .52
      const depth = 1 - Math.cos(angle)
      return [.64 * Math.sin(angle), -.10 * depth, -270 * depth, 0, -48 * Math.sin(angle), 0, .83 - depth * .17]
    }
    case 1: {
      const angle = d * Math.PI / 3 + t * 1.5
      return [.56 * Math.sin(angle), .385 * Math.cos(angle), 150 * Math.cos(angle) - 125,
        -10 * Math.sin(angle), -22 * Math.sin(angle), 25 * Math.sin(angle), d === 0 ? .47 : .32]
    }
    case 2: {
      const j = [0, 2, 1, 3, 4, 5][i]
      const lift = i === 2 ? Math.cos(t * 3) ** 2 : 0
      return [(j % 3 - 1) * .46, (j < 3 ? -.25 : .25) + lift * .09,
        -95 + 185 * lift - (j % 2) * 25, 0, 0, 0, .435 + .14 * lift]
    }
    case 3: {
      const angle = d * Math.PI / 3 - t * 2.4
      return [0, .68 * Math.sin(angle), 365 * (Math.cos(angle) - 1),
        -angle * 180 / Math.PI, 0, 0, .72]
    }
    case 4: {
      const [x,y,z,rx,ry,rz,s] = field[i]
      return [x * (1 + t * .45), y + t * (i % 2 ? .27 : -.23), z + t * (i === 4 ? -220 : 255),
        rx, ry + t * 24, rz, s]
    }
    case 5:
      return [(i - 2.5) * .14, (2.5 - i) * .135, (i - 5) * 72, 0, -12, 3 * (i - 3), .59]
    default:
      return [(i - 5) * .041, (5 - i) * .013, (i - 5) * 23, 0, 0, (i - 5) * 3, .92]
  }
}

const keys = [0.055, .225, .395, .565, .735, .868, .975]
export function paintDeck(cards: HTMLElement[], p: number) {
  let k = 0
  while (k < keys.length - 2 && p > keys[k + 1]) k++
  const phase = (p - keys[k]) / (keys[k + 1] - keys[k])
  cards.forEach((card, i) => {
    const from = formation(k, i, phase)
    const to = formation(k + 1, i, phase - 1)
    const mix = smooth((phase - .09 - i * .018) / .73)
    // Take the short path around the roll to avoid spinning a panel backwards.
    if (k === 3) to[3] += 360 * Math.round((from[3] - to[3]) / 360)
    const [x,y,z,rx,ry,rz,s] = from.map((v, j) => v + (to[j] - v) * mix)
    card.style.transform = `translate3d(${x*100}%,${y*100}%,${z}px) rotateZ(${rz}deg) rotateY(${ry}deg) rotateX(${rx}deg) scale(${s})`
    card.style.zIndex = String(Math.round(z + 900))
    card.style.opacity = String(.55 + .45 * clamp(1 + z / 380))
    if (i === 5) {
      const mask = smooth((p - .77) / .07) * (1 - smooth((p - .84) / .08))
      card.style.clipPath = `inset(0 ${mask * 64}% 0 0 round 14px)`
    }
  })
  return stops.slice(1).filter((_, i) => p >= (keys[i] + keys[i+1]) / 2).length
}
