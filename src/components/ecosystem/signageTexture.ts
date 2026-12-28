import * as THREE from 'three'

const AINTRIX_GLYPHS: { path: string; width: number }[] = [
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

/**
 * Generates crisp architectural signage textures matching the exact campus reference:
 * - Custom AINTRIX geometric wordmark for the Central Facade
 * - Clean architectural sans-serif + spaced mono sublabel for RYZEWORKS and SHADOWS SPHERE
 */
export function createSignagePlateTexture(
  title: string,
  subtitle: string,
  variant: 'silver' | 'dark',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 320
  const ctx = canvas.getContext('2d')!

  ctx.clearRect(0, 0, canvas.width, canvas.height)

  ctx.save()
  ctx.shadowColor = 'rgba(255, 255, 255, 0.55)'
  ctx.shadowBlur = 12
  ctx.fillStyle = variant === 'silver' ? '#F5F5F3' : '#FFFFFF'

  if (title === 'AINTRIX') {
    const gap = 26
    const totalUnits =
      AINTRIX_GLYPHS.reduce((sum, g) => sum + g.width, 0) +
      gap * (AINTRIX_GLYPHS.length - 1)
    const targetWidth = canvas.width * 0.64
    const scale = targetWidth / totalUnits
    const startX = (canvas.width - targetWidth) / 2
    const startY = canvas.height * 0.24

    let cursorX = startX
    for (const glyph of AINTRIX_GLYPHS) {
      ctx.save()
      ctx.translate(cursorX, startY)
      ctx.scale(scale, scale)
      ctx.fill(new Path2D(glyph.path))
      ctx.restore()
      cursorX += (glyph.width + gap) * scale
    }
  } else {
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const fontSize = title.length > 11 ? 66 : 78
    ctx.font = `600 ${fontSize}px "Space Grotesk", "Inter", sans-serif`
    ctx.fillText(title, canvas.width / 2, canvas.height * 0.42)
  }
  ctx.restore()

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#D7D7D7'
  ctx.font = '500 22px "JetBrains Mono", "Inter", monospace'
  ctx.fillText(subtitle.toUpperCase(), canvas.width / 2, canvas.height * 0.68)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}
