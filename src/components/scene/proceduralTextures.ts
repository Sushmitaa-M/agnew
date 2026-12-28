import * as THREE from 'three'

/**
 * Generates a subtle brushed-metal roughness & bump texture for metallic panels.
 */
export function createBrushedMetalTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#909090'
  ctx.fillRect(0, 0, size, size)

  // Fine vertical architectural panel grain + subtle seam lines
  for (let x = 0; x < size; x++) {
    const streak = 128 + Math.sin(x * 0.7) * 18 + Math.cos(x * 2.3) * 10
    ctx.fillStyle = `rgb(${streak}, ${streak}, ${streak})`
    ctx.fillRect(x, 0, 1, size)
  }

  ctx.fillStyle = '#525252'
  for (let x = 0; x < size; x += 64) {
    ctx.fillRect(x, 0, 2, size)
  }
  for (let y = 0; y < size; y += 128) {
    ctx.fillRect(0, y, size, 2)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(3, 3)
  texture.needsUpdate = true
  return texture
}

/**
 * Generates a vertical interior wall wash texture (bright upper ceiling light spill
 * fading down into darker interior shadow with subtle vertical structural shadow bands).
 */
export function createInteriorWashTexture(): THREE.CanvasTexture {
  const width = 256
  const height = 256
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  const vGrad = ctx.createLinearGradient(0, 0, 0, height)
  vGrad.addColorStop(0.0, '#ffffff')
  vGrad.addColorStop(0.28, '#e8e8e6')
  vGrad.addColorStop(0.62, '#8d8f94')
  vGrad.addColorStop(1.0, '#303236')
  ctx.fillStyle = vGrad
  ctx.fillRect(0, 0, width, height)

  // Subtle interior structural partition depth bands
  ctx.fillStyle = 'rgba(18, 20, 24, 0.28)'
  for (let x = 32; x < width; x += 64) {
    ctx.fillRect(x, 0, 8, height)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

/**
 * Generates a large-format honed stone paver texture for the foreground promenade,
 * eliminating uniform specular glare while preserving architectural scale.
 */
export function createPaverTexture(): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#b4b4b4'
  ctx.fillRect(0, 0, size, size)

  // Subtle mottled stone roughness variation
  for (let i = 0; i < 900; i++) {
    const x = ((Math.sin(i * 12.9898) * 43758.5453) % 1) * size
    const y = ((Math.sin(i * 78.233) * 24634.6345) % 1) * size
    const absX = x < 0 ? x + size : x
    const absY = y < 0 ? y + size : y
    const shade = 155 + (i % 55)
    ctx.fillStyle = `rgba(${shade},${shade},${shade},0.16)`
    ctx.fillRect(absX, absY, 16, 12)
  }

  // Crisp architectural stone paver joints
  ctx.fillStyle = '#484848'
  for (let y = 0; y < size; y += 128) {
    ctx.fillRect(0, y, size, 2)
  }
  for (let x = 0; x < size; x += 128) {
    ctx.fillRect(x, 0, 2, size)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(4, 12)
  texture.needsUpdate = true
  return texture
}

/**
 * Generates a multi-octave stretched horizontal ripple normal map for crisp
 * vertical water reflections sliced by calm horizontal waves.
 */
export function createWaterRippleNormalMap(): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(size, size)

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2
      const v = (y / size) * Math.PI * 2

      const dy =
        Math.cos(v * 8 + Math.sin(u * 2) * 0.4) * 0.38 +
        Math.cos(v * 18 - Math.cos(u * 3) * 0.35) * 0.24 +
        Math.cos(v * 34 + Math.sin(u * 5) * 0.25) * 0.12

      const dx =
        Math.sin(u * 2 + v * 3) * 0.05 +
        Math.sin(u * 4 - v * 5) * 0.03

      const idx = (y * size + x) * 4
      img.data[idx] = Math.floor((dx * 0.5 + 0.5) * 255)
      img.data[idx + 1] = Math.floor((dy * 0.5 + 0.5) * 255)
      img.data[idx + 2] = 248
      img.data[idx + 3] = 255
    }
  }

  ctx.putImageData(img, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(20, 15)
  texture.needsUpdate = true
  return texture
}

/**
 * Generates an organic irregular botanical leaf-cluster alpha-cutout texture
 * for natural architectural tree foliage cards (avoiding polyhedral sphere blobs).
 */
export function createLeafClusterTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  ctx.clearRect(0, 0, size, size)

  const seeded = (n: number) => {
    const v = Math.sin(n * 91.3458 + 17.13) * 47453.5453
    return v - Math.floor(v)
  }

  // Fine dark twig lines inside cluster
  ctx.strokeStyle = '#1b1d20'
  ctx.lineWidth = 2.2
  ctx.beginPath()
  ctx.moveTo(size * 0.5, size * 0.92)
  ctx.lineTo(size * 0.48, size * 0.48)
  ctx.moveTo(size * 0.49, size * 0.68)
  ctx.lineTo(size * 0.26, size * 0.44)
  ctx.moveTo(size * 0.49, size * 0.62)
  ctx.lineTo(size * 0.74, size * 0.4)
  ctx.stroke()

  // Irregular cluster of ~95 organic leaves leaving natural light gaps
  for (let i = 0; i < 95; i++) {
    const angle = seeded(i * 3 + 1) * Math.PI * 2
    const radius = Math.pow(seeded(i * 3 + 2), 0.72) * (size * 0.36)
    const cx = size * 0.5 + Math.cos(angle) * radius
    const cy = size * 0.48 + Math.sin(angle) * radius * 0.85

    const rx = 8 + seeded(i * 5 + 3) * 11
    const ry = 5 + seeded(i * 5 + 4) * 7
    const rot = seeded(i * 5 + 5) * Math.PI

    const tone = Math.floor(42 + seeded(i * 7 + 1) * 44)
    ctx.fillStyle = `rgb(${tone}, ${tone + 2}, ${tone + 5})`

    ctx.beginPath()
    ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2)
    ctx.fill()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}
