import { useEffect, useRef } from 'react'
import type { ReactNode, RefObject } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

function buildLoadPriorityOrder(
  frameCount: number,
  reducedMotion: boolean,
  staticFrameIndex: number,
): number[] {
  const safeStatic = Math.max(0, Math.min(frameCount - 1, staticFrameIndex))
  if (reducedMotion) {
    return [safeStatic]
  }

  const seen = new Set<number>()
  const order: number[] = []
  const push = (idx: number) => {
    if (idx >= 0 && idx < frameCount && !seen.has(idx)) {
      seen.add(idx)
      order.push(idx)
    }
  }

  // First, static fallback, and end frame immediately
  push(0)
  push(safeStatic)
  push(frameCount - 1)

  // Progressive refinement strides (coarse keyframes first, then dense in-betweens)
  for (const stride of [16, 8, 4, 2, 1]) {
    for (let i = 0; i < frameCount; i += stride) {
      push(i)
    }
  }

  return order
}

function findNearestLoaded(
  loaded: Array<HTMLImageElement | null>,
  targetIndex: number,
  frameCount: number,
): number {
  if (loaded[targetIndex]) return targetIndex

  for (let offset = 1; offset < frameCount; offset += 1) {
    const back = targetIndex - offset
    if (back >= 0 && loaded[back]) return back
    const forward = targetIndex + offset
    if (forward < frameCount && loaded[forward]) return forward
  }

  return -1
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number,
  alpha: number,
  portraitSafeWidthRatio?: number,
) {
  const imgWidth = img.naturalWidth || 1920
  const imgHeight = img.naturalHeight || 1080
  let scale = Math.max(canvasWidth / imgWidth, canvasHeight / imgHeight)

  // On narrow portrait viewports, allow fitting the central subject width cleanly without hard side clipping
  if (
    portraitSafeWidthRatio &&
    canvasWidth < canvasHeight &&
    portraitSafeWidthRatio > 0 &&
    portraitSafeWidthRatio <= 1
  ) {
    const portraitScale = canvasWidth / (imgWidth * portraitSafeWidthRatio)
    scale = Math.min(scale, Math.max(portraitScale, canvasWidth / imgWidth))
  }

  const drawWidth = imgWidth * scale
  const drawHeight = imgHeight * scale
  const offsetX = (canvasWidth - drawWidth) * 0.5
  const offsetY = (canvasHeight - drawHeight) * 0.5

  if (alpha >= 0.999 && (drawHeight < canvasHeight || drawWidth < canvasWidth)) {
    ctx.globalAlpha = 1
    ctx.fillStyle = '#050505'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)
  }

  ctx.globalAlpha = alpha
  ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight)

  // Feather top & bottom frame borders smoothly into #050505 when portrait-fitted
  if (alpha >= 0.999 && drawHeight < canvasHeight - 2) {
    ctx.globalAlpha = 1
    const feather = Math.max(24, drawHeight * 0.16)
    const topGrad = ctx.createLinearGradient(0, offsetY, 0, offsetY + feather)
    topGrad.addColorStop(0, '#050505')
    topGrad.addColorStop(1, 'rgba(5, 5, 5, 0)')
    ctx.fillStyle = topGrad
    ctx.fillRect(0, offsetY - 2, canvasWidth, feather + 2)

    const bottomStart = offsetY + drawHeight - feather
    const botGrad = ctx.createLinearGradient(0, bottomStart, 0, offsetY + drawHeight + 2)
    botGrad.addColorStop(0, 'rgba(5, 5, 5, 0)')
    botGrad.addColorStop(1, '#050505')
    ctx.fillStyle = botGrad
    ctx.fillRect(0, bottomStart, canvasWidth, feather + 4)
  }
}

export interface ScrollFrameSequenceProps {
  frameCount: number
  getFrameUrl: (frameIndex: number) => string
  progressRef: RefObject<number>
  active?: boolean
  staticFrameIndex?: number
  damping?: number
  maxConcurrentLoads?: number
  startDelayMs?: number
  posterAlt: string
  onDampedProgress?: (progress: number) => void
  pointerParallax?: boolean
  kineticVelocityZoom?: boolean
  portraitSafeWidthRatio?: number
  className?: string
  children?: ReactNode
}

/**
 * Reusable Full-HD scroll-controlled canvas sequence player with prioritized
 * WebP preloading, off-thread decode, dt-independent exponential damping, and
 * optional pointer-parallax + velocity depth response.
 */
export function ScrollFrameSequence({
  frameCount,
  getFrameUrl,
  progressRef,
  active = true,
  staticFrameIndex = frameCount - 1,
  damping = 14,
  maxConcurrentLoads = 4,
  startDelayMs = 0,
  posterAlt,
  onDampedProgress,
  pointerParallax = false,
  kineticVelocityZoom = false,
  portraitSafeWidthRatio,
  className = '',
  children,
}: ScrollFrameSequenceProps) {
  const reducedMotion = useReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const overlayFrameRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const activeRef = useRef(active)
  const getFrameUrlRef = useRef(getFrameUrl)
  const onDampedRef = useRef(onDampedProgress)

  useEffect(() => {
    activeRef.current = active
  }, [active])

  useEffect(() => {
    getFrameUrlRef.current = getFrameUrl
  }, [getFrameUrl])

  useEffect(() => {
    onDampedRef.current = onDampedProgress
  }, [onDampedProgress])

  const initialFrameIndex = reducedMotion
    ? Math.max(0, Math.min(frameCount - 1, staticFrameIndex))
    : 0
  const posterUrl = getFrameUrl(initialFrameIndex)

  useEffect(() => {
    const container = containerRef.current
    const stage = stageRef.current
    const overlayFrame = overlayFrameRef.current
    const canvas = canvasRef.current
    if (!container || !canvas || frameCount <= 0) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let disposed = false
    let rafId = 0
    let canvasPixelWidth = canvas.width
    let canvasPixelHeight = canvas.height
    const lastFrame = frameCount - 1
    let currentFrame = reducedMotion
      ? Math.max(0, Math.min(lastFrame, staticFrameIndex))
      : 0
    let lastDrawnFrame = -999
    let forceRedraw = true
    let lastTimestamp = performance.now()

    let targetPointerX = 0
    let targetPointerY = 0
    let currentPointerX = 0
    let currentPointerY = 0

    const loadedImages: Array<HTMLImageElement | null> = new Array(frameCount).fill(null)

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const nextWidth = Math.max(1, Math.round(rect.width * dpr))
      const nextHeight = Math.max(1, Math.round(rect.height * dpr))

      canvasPixelWidth = nextWidth
      canvasPixelHeight = nextHeight
      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth
        canvas.height = nextHeight
      }
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'medium'
      forceRedraw = true

      if (overlayFrame) {
        const cssW = rect.width || 1
        const cssH = rect.height || 1
        let cssScale = Math.max(cssW / 1920, cssH / 1080)
        if (
          portraitSafeWidthRatio &&
          cssW < cssH &&
          portraitSafeWidthRatio > 0 &&
          portraitSafeWidthRatio <= 1
        ) {
          const portraitScale = cssW / (1920 * portraitSafeWidthRatio)
          cssScale = Math.min(cssScale, Math.max(portraitScale, cssW / 1920))
        }
        const cssDrawW = 1920 * cssScale
        const cssDrawH = 1080 * cssScale
        const cssOffsetX = (cssW - cssDrawW) * 0.5
        const cssOffsetY = (cssH - cssDrawH) * 0.5
        overlayFrame.style.left = `${cssOffsetX}px`
        overlayFrame.style.top = `${cssOffsetY}px`
        overlayFrame.style.width = `${cssDrawW}px`
        overlayFrame.style.height = `${cssDrawH}px`
      }
    }

    resizeCanvas()

    const resizeObserver = new ResizeObserver(resizeCanvas)
    resizeObserver.observe(container)

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerParallax || reducedMotion) return
      const w = window.innerWidth || 1
      const h = window.innerHeight || 1
      targetPointerX = (e.clientX / w - 0.5) * 2
      targetPointerY = (e.clientY / h - 0.5) * 2
    }

    if (pointerParallax && !reducedMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
    }

    const renderFrame = (frameValue: number) => {
      const baseIndex = Math.max(0, Math.min(lastFrame, Math.floor(frameValue)))
      const nextIndex = Math.min(lastFrame, baseIndex + 1)
      const frac = frameValue - baseIndex

      const primaryLoadedIdx = findNearestLoaded(loadedImages, baseIndex, frameCount)
      if (primaryLoadedIdx === -1) return false

      const primaryImg = loadedImages[primaryLoadedIdx]
      if (!primaryImg) return false

      drawCoverImage(
        ctx,
        primaryImg,
        canvasPixelWidth,
        canvasPixelHeight,
        1,
        portraitSafeWidthRatio,
      )

      const targetProgress = reducedMotion
        ? 1
        : Math.max(0, Math.min(1, progressRef.current ?? 0))
      const targetDelta = Math.abs(targetProgress * lastFrame - frameValue)
      if (
        !reducedMotion &&
        targetDelta <= 1.2 &&
        frac > 0.08 &&
        frac < 0.92 &&
        nextIndex !== baseIndex &&
        loadedImages[baseIndex] &&
        loadedImages[nextIndex]
      ) {
        drawCoverImage(
          ctx,
          loadedImages[nextIndex] as HTMLImageElement,
          canvasPixelWidth,
          canvasPixelHeight,
          frac,
          portraitSafeWidthRatio,
        )
      }

      ctx.globalAlpha = 1
      return true
    }

    const tick = (now: number) => {
      if (disposed) return

      const dt = Math.min(Math.max((now - lastTimestamp) / 1000, 0.001), 0.05)
      lastTimestamp = now

      const targetProgress = reducedMotion
        ? Math.max(0, Math.min(lastFrame, staticFrameIndex)) / Math.max(1, lastFrame)
        : Math.max(0, Math.min(1, progressRef.current ?? 0))
      const targetFrame = targetProgress * lastFrame
      const diff = targetFrame - currentFrame

      if (reducedMotion || !activeRef.current) {
        currentFrame = targetFrame
      } else if (Math.abs(diff) < 0.01) {
        currentFrame = targetFrame
      } else {
        const factor = 1 - Math.exp(-damping * dt)
        currentFrame += diff * factor
      }

      if ((pointerParallax || kineticVelocityZoom) && !reducedMotion && stage) {
        const pFactor = 1 - Math.exp(-7 * dt)
        currentPointerX += (targetPointerX - currentPointerX) * pFactor
        currentPointerY += (targetPointerY - currentPointerY) * pFactor
        const vel = kineticVelocityZoom ? Math.min(Math.abs(diff) * 0.0028, 0.022) : 0
        const scale = (pointerParallax ? 1.028 : 1.0) + vel
        const tx = pointerParallax ? (-currentPointerX * 14).toFixed(2) : '0.00'
        const ty = pointerParallax ? (-currentPointerY * 9).toFixed(2) : '0.00'
        stage.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale.toFixed(4)})`
      }

      if (forceRedraw || Math.abs(currentFrame - lastDrawnFrame) > 0.004) {
        if (renderFrame(currentFrame)) {
          lastDrawnFrame = currentFrame
          forceRedraw = false
        }
        onDampedRef.current?.(currentFrame / Math.max(1, lastFrame))
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)

    const loadQueue = buildLoadPriorityOrder(frameCount, reducedMotion, staticFrameIndex)
    let cursor = 0
    let secondaryTimer = 0
    let initialTimer = 0

    const spawnLoader = () => {
      if (disposed || cursor >= loadQueue.length) return
      const frameIdx = loadQueue[cursor]
      cursor += 1

      const img = new Image()
      img.decoding = 'async'
      if (frameIdx === 0 || (reducedMotion && frameIdx === staticFrameIndex)) {
        img.fetchPriority = startDelayMs === 0 ? 'high' : 'auto'
      }

      const markReady = () => {
        if (disposed) return
        loadedImages[frameIdx] = img
        if (Math.abs(frameIdx - currentFrame) <= 16) {
          forceRedraw = true
        }
        spawnLoader()
      }

      img.onload = () => {
        if (typeof img.decode === 'function') {
          img
            .decode()
            .then(markReady)
            .catch(() => {
              if (img.naturalWidth > 0) markReady()
              else spawnLoader()
            })
        } else {
          markReady()
        }
      }

      img.onerror = () => {
        spawnLoader()
      }

      img.src = getFrameUrlRef.current(frameIdx)
    }

    const startWorkers = () => {
      if (disposed) return
      const workerCount = Math.min(maxConcurrentLoads, loadQueue.length)
      spawnLoader()
      secondaryTimer = window.setTimeout(() => {
        if (disposed) return
        for (let w = 1; w < workerCount; w += 1) {
          spawnLoader()
        }
      }, 60)
    }

    if (startDelayMs > 0) {
      initialTimer = window.setTimeout(startWorkers, startDelayMs)
    } else {
      startWorkers()
    }

    return () => {
      disposed = true
      window.clearTimeout(initialTimer)
      window.clearTimeout(secondaryTimer)
      window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      if (pointerParallax && !reducedMotion) {
        window.removeEventListener('pointermove', onPointerMove)
      }
      if (stage) {
        stage.style.transform = ''
      }
      for (let i = 0; i < loadedImages.length; i += 1) {
        loadedImages[i] = null
      }
    }
  }, [
    damping,
    frameCount,
    kineticVelocityZoom,
    maxConcurrentLoads,
    pointerParallax,
    portraitSafeWidthRatio,
    progressRef,
    reducedMotion,
    startDelayMs,
    staticFrameIndex,
  ])

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden bg-[#050505] ${className}`}
    >
      <div ref={stageRef} className="relative h-full w-full will-change-transform">
        <img
          src={posterUrl}
          alt={posterAlt}
          fetchPriority={startDelayMs === 0 ? 'high' : 'auto'}
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
        />
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none relative block h-full w-full"
        />
        {children && (
          <div
            ref={overlayFrameRef}
            className="pointer-events-none absolute overflow-visible"
          >
            {children}
          </div>
        )}
      </div>
    </div>
  )
}
