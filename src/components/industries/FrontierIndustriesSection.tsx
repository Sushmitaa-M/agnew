import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  CinematicIndustryBrief,
  type CinematicBriefOrigin,
} from './CinematicIndustryBrief'
import {
  CARD_COUNT,
  CARD_FRAGMENT_SHADER,
  CARD_INDUSTRY_MAP,
  CARD_VERTEX_SHADER,
  INDUSTRY_STOPS,
  evaluateCardPose,
  evaluateIndicatorPosition,
  type CardPose,
} from './frontierChoreography'
import { getGsap } from '@/animations/gsap'
import {
  BRAND_CONTENT,
  INDUSTRIES,
  VENTURES,
  type AppRoute,
  type IndustrySpec,
} from '@/data/aintrixData'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const PHILOSOPHY_SPLIT = 0.46
const HORIZONTAL_START = 0.68
const PHILOSOPHY_STATEMENT = 'Ideas are the beginning. Execution builds the future.'

const VENTURE_IMAGES = [
  {
    id: 'aintrix',
    index: '01',
    name: VENTURES[0].name,
    category: VENTURES[0].category,
    image: '/assets/philosophy/aintrix.jpg',
    alt: 'Black sphere surrounded by orbital pathways representing AINTRIX',
    summary: VENTURES[0].summary,
    pillars: VENTURES[0].pillars,
    route: VENTURES[0].route,
  },
  {
    id: 'ryzeworks',
    index: '02',
    name: VENTURES[1].name,
    category: VENTURES[1].category,
    image: '/assets/philosophy/ryzeworks.jpg',
    alt: 'Floating monochrome editorial design sheets representing RYZEWORKS',
    summary: VENTURES[1].summary,
    pillars: VENTURES[1].pillars,
    route: VENTURES[1].route,
  },
  {
    id: 'shadows-sphere',
    index: '03',
    name: VENTURES[2].name,
    category: VENTURES[2].category,
    image: '/assets/philosophy/shadows-sphere.jpg',
    alt: 'Floating digital software interfaces representing SHADOWS SPHERE',
    summary: VENTURES[2].summary,
    pillars: VENTURES[2].pillars,
    route: VENTURES[2].route,
  },
] as const

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smoothstep = (v: number) => {
  const t = clamp01(v)
  return t * t * (3 - 2 * t)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M4 20 20 4M5 4h15v15" />
    </svg>
  )
}

interface CardRig {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  aspect: number
}

export function FrontierIndustriesSection({
  onNavigate,
}: {
  onNavigate: (route: AppRoute) => void
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const leftRef = useRef<HTMLDivElement>(null)
  const rightStageRef = useRef<HTMLDivElement>(null)
  const stageTopRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const progressBarRef = useRef<HTMLSpanElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Continuous Our Philosophy transition layers (same pinned stage — zero break!)
  const philBgRef = useRef<HTMLDivElement>(null)
  const philFrameRef = useRef<HTMLDivElement>(null)
  const philStackRef = useRef<HTMLDivElement>(null)
  const philTextBlackRef = useRef<HTMLDivElement>(null)
  const philTextWhiteRef = useRef<HTMLDivElement>(null)
  const philTextWhiteWrapRef = useRef<HTMLDivElement>(null)
  const philContentRef = useRef<HTMLDivElement>(null)
  const ventureCardRefs = useRef<Array<HTMLDivElement | null>>([])
  const ventureLabelRefs = useRef<Array<HTMLSpanElement | null>>([])
  const ventureTrackRef = useRef<HTMLDivElement>(null)
  const venturePanelRefs = useRef<Array<HTMLElement | null>>([])
  const ventureFinaleRef = useRef<HTMLDivElement>(null)
  const ventureLabelMaskRef = useRef<HTMLDivElement>(null)
  const ventureViewportRef = useRef<HTMLDivElement>(null)

  const jumpRef = useRef<(index: number) => void>(() => {})
  const jumpPhilosophyRef = useRef<() => void>(() => {})

  const pointerTarget = useRef({ x: 0, y: 0, active: 0 })
  const hoveredRowRef = useRef<number | null>(null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [expandedVenture, setExpandedVenture] = useState(0)
  const [selectedIndustry, setSelectedIndustry] = useState<IndustrySpec | null>(null)
  const [briefOriginRect, setBriefOriginRect] = useState<CinematicBriefOrigin | null>(null)
  const [webglFailed, setWebglFailed] = useState(false)

  const openBrief = (industry: IndustrySpec) => {
    const rect = rightStageRef.current?.getBoundingClientRect()
    if (rect) {
      setBriefOriginRect({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      })
    } else {
      setBriefOriginRect(null)
    }
    setSelectedIndustry(industry)
  }

  const exitToNextSection = () => {
    setSelectedIndustry(null)
    requestAnimationFrame(() => {
      jumpPhilosophyRef.current()
    })
  }

  const reduced = useReducedMotion()
  const current = INDUSTRIES[activeIndex]

  // Preload the 3 Philosophy venture images eagerly
  useEffect(() => {
    VENTURE_IMAGES.forEach((v) => {
      const img = new Image()
      img.decoding = 'async'
      img.src = v.image
    })
  }, [])

  useEffect(() => {
    if (reduced || webglFailed) {
      jumpRef.current = (i: number) => setActiveIndex(i)
    }
  }, [reduced, webglFailed])

  useLayoutEffect(() => {
    const stage = stageRef.current
    const leftCol = leftRef.current
    const rightStage = rightStageRef.current
    const stageTop = stageTopRef.current
    const viewport = viewportRef.current
    const philBg = philBgRef.current
    const philFrame = philFrameRef.current
    const philStack = philStackRef.current
    const philTextBlack = philTextBlackRef.current
    const philTextWhite = philTextWhiteRef.current
    const philTextWhiteWrap = philTextWhiteWrapRef.current
    const philContent = philContentRef.current
    if (!stage || !rightStage || !viewport || reduced || webglFailed) return

    const { gsap, ScrollTrigger } = getGsap()
    const media = gsap.matchMedia()

    const cleanup = () => {
      media.revert()
    }

    media.add(
      '(prefers-reduced-motion: no-preference) and (min-height: 580px) and (min-width: 320px)',
      () => {
        let renderer: THREE.WebGLRenderer
        try {
          renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
          })
        } catch {
          setWebglFailed(true)
          return
        }

        const isMobile = window.innerWidth <= 900
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2))
        renderer.setClearColor(0x000000, 0)
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.domElement.className = 'fi-canvas'
        renderer.domElement.setAttribute('aria-hidden', 'true')
        viewport.innerHTML = ''
        viewport.appendChild(renderer.domElement)

        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 40)
        camera.position.set(0, 0, 6.2)
        camera.lookAt(0, 0, 0)

        const sharedGeo = new THREE.PlaneGeometry(1, 1, 22, 18)
        const loader = new THREE.TextureLoader()
        const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy())
        const textures: THREE.Texture[] = []
        let loadedCount = 0
        let disposed = false

        const rigs: CardRig[] = Array.from({ length: CARD_COUNT }, () => {
          const material = new THREE.ShaderMaterial({
            vertexShader: CARD_VERTEX_SHADER,
            fragmentShader: CARD_FRAGMENT_SHADER,
            transparent: true,
            depthWrite: true,
            side: THREE.DoubleSide,
            uniforms: {
              photo: { value: null },
              crop: { value: new THREE.Vector2(1, 1) },
              light: { value: 1 },
              opacity: { value: 0 },
              sheen: { value: 0.5 },
              hover: { value: 0 },
              maskX: { value: 0 },
              bendX: { value: 0 },
              bendY: { value: 0 },
              cardAspect: { value: 1.2 },
            },
          })
          const mesh = new THREE.Mesh(sharedGeo, material)
          mesh.frustumCulled = false
          scene.add(mesh)
          return { mesh, aspect: 1.33 }
        })

        const domCards = philStack
          ? Array.from(philStack.querySelectorAll<HTMLElement>('.fip-card'))
          : []

        const pose: CardPose = {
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
          opacity: 0,
          light: 1,
          maskX: 0,
          sheen: 0.5,
          depthBias: 0,
        }

        const state = { progress: 0 }
        const smoothPtr = { x: 0, y: 0, active: 0 }
        let lastActive = -1
        let rowCenters: number[] = []
        let ready = false
        let isPinned = false
        let lastLightMode = false

        function applyNavTheme(light: boolean, pinned: boolean) {
          const root = document.documentElement
          if (light) {
            if (!lastLightMode) {
              lastLightMode = true
              root.dataset.fiLightNav = 'true'
              delete root.dataset.fiPinned
              delete root.dataset.fiHeaderPeek
            }
          } else {
            if (lastLightMode) {
              lastLightMode = false
              delete root.dataset.fiLightNav
            }
            if (pinned) {
              root.dataset.fiPinned = 'true'
            } else {
              delete root.dataset.fiPinned
              delete root.dataset.fiHeaderPeek
            }
          }
        }

        function measureRows() {
          const list = listRef.current
          if (!list) return
          const buttons = Array.from(list.querySelectorAll<HTMLButtonElement>('.fi-row'))
          rowCenters = buttons.map((btn) => btn.offsetTop + btn.offsetHeight / 2)
        }

        function updateIndicator(indP: number, masterP: number) {
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${clamp01(masterP)})`
          }
          const dot = indicatorRef.current
          if (!dot || rowCenters.length === 0) return
          const f = evaluateIndicatorPosition(indP)
          const i0 = Math.floor(f)
          const i1 = Math.min(rowCenters.length - 1, i0 + 1)
          const frac = f - i0
          const y = rowCenters[i0] + (rowCenters[i1] - rowCenters[i0]) * frac
          dot.style.transform = `translate3d(0, ${y}px, 0)`
        }

        function paintPhilosophyHandoff(masterP: number) {
          // b ∈ [0, 1] spans REVERSE-STACK + STATEMENT → BLACK BOX LANDING (0.46 → 0.68)
          const b = clamp01((masterP - PHILOSOPHY_SPLIT) / (HORIZONTAL_START - PHILOSOPHY_SPLIT))
          // h ∈ [0, 1] spans INLINE 3-IMAGE TRANSFORM + HORIZONTAL SCROLL + FINALE (0.68 → 1.00)
          const h = clamp01((masterP - HORIZONTAL_START) / (1 - HORIZONTAL_START))

          const inBridge = masterP >= PHILOSOPHY_SPLIT - 0.008
          const vw = window.innerWidth
          const vh = window.innerHeight
          const compact = vw <= 900

          if (isPinned) {
            applyNavTheme(b > 0.06, true)
          }

          const uiOut = smoothstep(b / 0.16)
          if (leftCol) {
            leftCol.style.opacity = String(1 - uiOut)
            leftCol.style.transform = `translate3d(${-uiOut * 36}px, 0, 0)`
            leftCol.style.pointerEvents = uiOut > 0.6 ? 'none' : 'auto'
          }
          if (stageTop) {
            stageTop.style.opacity = String(1 - uiOut)
            stageTop.style.pointerEvents = 'none'
          }

          if (philBg) {
            const w = smoothstep(b / 0.24)
            const c = Math.round(lerp(5, 250, w))
            philBg.style.opacity = String(w)
            philBg.style.backgroundColor = `rgb(${c}, ${c}, ${Math.min(248, c)})`
          }

          const handoff = smoothstep(b / 0.14)
          const weblShift = smoothstep(b / 0.22)
          viewport!.style.opacity = String(1 - handoff)
          viewport!.style.transform = `translate3d(${-weblShift * vw * 0.08}px, 0, 0)`
          rightStage!.style.pointerEvents = b > 0.15 ? 'none' : 'auto'

          // Fade industry DOM cards OUT smoothly right inside the black box as the 3 new venture images transform IN
          const morphToVentures = smoothstep(h / 0.16)
          if (philStack) {
            const stackOp = inBridge ? handoff * (1 - morphToVentures) : 0
            philStack.style.opacity = String(stackOp)
            philStack.style.visibility = stackOp > 0.01 ? 'visible' : 'hidden'
          }

          const stackToLeft = smoothstep((b - 0.54) / 0.36)
          const settleInFrame = smoothstep((b - 0.74) / 0.22)

          let minL = Infinity
          let minT = Infinity
          let maxR = -Infinity
          let maxB = -Infinity

          domCards.forEach((card, i) => {
            const rank = domCards.length - 1 - i
            const revDelay = rank * 0.032
            const cardT = smoothstep((b - revDelay) / 0.26)
            const peelArc = Math.sin(cardT * Math.PI)

            const startX = compact ? vw * 0.06 + rank * 8 : vw * 0.21 - rank * 12
            const centerX = compact ? rank * 7 - 12 : rank * 16 - 24
            const leftX = compact ? -rank * 5 : -vw * 0.285 - rank * 12

            let cx = lerp(startX, centerX, cardT) + peelArc * (rank % 2 === 0 ? 58 : -44)
            cx = lerp(cx, leftX, stackToLeft)

            const startY = compact ? -vh * 0.14 + rank * 3 : rank * 3 - 6
            const centerY = compact ? -vh * 0.04 + rank * 5 : -rank * 7 + 16
            const finalY = compact ? -vh * 0.24 + rank * 3 : rank * 5
            let cy = lerp(startY, centerY, cardT) - peelArc * (26 + rank * 6)
            cy = lerp(cy, finalY, settleInFrame)

            const cz = -rank * 22 + peelArc * (rank * 12)
            const rz = lerp(
              -rank * 2.1 + 1.4,
              lerp(rank * 3.8 - 6, -rank * 2.8 + 1.5, settleInFrame),
              cardT,
            ) + peelArc * (rank % 2 === 0 ? 6 : -5)
            const ry = lerp(-6, lerp(10 * peelArc, 0, settleInFrame), cardT)
            const sc = lerp(
              0.96 - rank * 0.025,
              compact ? 0.62 - rank * 0.015 : 0.78 - rank * 0.02,
              settleInFrame,
            ) * (1 - morphToVentures * 0.12)

            card.style.transform = `translate3d(${cx}px, ${cy}px, ${cz}px) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${sc})`
            card.style.zIndex = String(
              Math.round(lerp(domCards.length - rank, rank + 1, Math.sin(clamp01((b - 0.02) / 0.30) * Math.PI) * 0.65)),
            )

            if (inBridge && h < 0.05) {
              const cardW = compact ? 170 : Math.min(370, Math.max(230, vw * 0.25))
              const cardH = cardW * 1.25
              const halfW = cardW * sc * 0.48
              const halfH = cardH * sc * 0.48
              const screenX = vw * 0.5 + cx
              const screenY = vh * 0.5 + cy
              minL = Math.min(minL, screenX - halfW)
              maxR = Math.max(maxR, screenX + halfW)
              minT = Math.min(minT, screenY - halfH)
              maxB = Math.max(maxB, screenY + halfH)
            }
          })

          // Dual-layer statement sweeping RIGHT → LEFT (pure black / pure white over cards)
          if (philTextBlack && philTextWhite && philTextWhiteWrap) {
            const textT = clamp01((b - 0.26) / 0.60)
            const textWidth = philTextBlack.offsetWidth || vw * 1.9
            const tx = lerp(vw + 40, -textWidth - 80, textT)
            const showText = inBridge && b >= 0.25 && b < 0.90 && h < 0.02
            const transform = `translate3d(${tx}px, -50%, 0)`

            philTextBlack.style.transform = transform
            philTextWhite.style.transform = transform
            philTextBlack.style.opacity = showText ? '1' : '0'
            philTextWhiteWrap.style.opacity = showText ? '1' : '0'

            if (showText && minL < maxR && minT < maxB) {
              const topPct = Math.max(0, minT)
              const rightPx = Math.max(0, vw - maxR)
              const botPx = Math.max(0, vh - maxB)
              const leftPx = Math.max(0, minL)
              philTextWhiteWrap.style.clipPath = `inset(${topPct.toFixed(1)}px ${rightPx.toFixed(1)}px ${botPx.toFixed(1)}px ${leftPx.toFixed(1)}px round 12px)`
            } else {
              philTextWhiteWrap.style.clipPath = 'inset(0px 100% 0px 0px)'
            }
          }

          // Dark left black box rises from below and STAYS pinned through the horizontal venture scroll
          if (philFrame) {
            const exitLift = smoothstep((h - 0.90) / 0.10)
            const fy = (1 - settleInFrame) * vh * 0.85 - exitLift * 36
            philFrame.style.transform = `translate3d(0, ${fy}px, 0) scale(${lerp(0.92, 1, settleInFrame) * lerp(1, 0.96, exitLift)})`
            philFrame.style.opacity = String(settleInFrame)
            if (h < 0.34) {
              philFrame.style.backgroundColor = '#0b0c0e'
            } else if (h < 0.62) {
              philFrame.style.backgroundColor = '#141518'
            } else {
              philFrame.style.backgroundColor = '#070809'
            }
          }

          // ── INSIDE THE BLACK BOX: 3 new uploaded images transform IN & scroll horizontally right → left
          const vViewport = ventureViewportRef.current
          const vLabelMask = ventureLabelMaskRef.current
          const vTrack = ventureTrackRef.current
          const vFinale = ventureFinaleRef.current

          const unfold = smoothstep((h - 0.10) / 0.16)
          const slideIdx = smoothstep((h - 0.24) / 0.18) + smoothstep((h - 0.50) / 0.18)
          const finaleBlend = smoothstep((h - 0.78) / 0.14)

          if (vViewport) {
            vViewport.style.opacity = String(morphToVentures)
            vViewport.style.visibility = morphToVentures > 0.01 ? 'visible' : 'hidden'
          }
          if (vLabelMask) {
            vLabelMask.style.opacity = String(morphToVentures * (1 - finaleBlend))
          }

          const boxW = philFrame?.clientWidth || 460
          const spacing = compact ? boxW * 0.78 : boxW * 0.84

          VENTURE_IMAGES.forEach((_, i) => {
            const card = ventureCardRefs.current[i]
            if (!card) return
            const stackX = i * 20 - 14
            const stackY = -i * 10 + 6
            const stackR = i * 2.5 - 1.2
            const stackS = (1 - i * 0.06) * lerp(0.86, 1, morphToVentures)

            const trackX = (i - slideIdx) * spacing
            const dist = Math.abs(i - slideIdx)
            const trackS = clamp01(1 - dist * 0.16)
            const trackOp = i === 0 ? 1 : clamp01(1 - dist * 0.36)

            const gatherX = (i - 1) * (compact ? boxW * 0.22 : boxW * 0.24)
            const gatherY = i === 1 ? -10 : 12
            const gatherR = (i - 1) * 5.2
            const gatherS = i === 1 ? 0.74 : 0.66

            let cx = lerp(stackX, trackX, unfold)
            let cy = lerp(stackY, 0, unfold)
            let cr = lerp(stackR, 0, unfold)
            let cs = lerp(stackS, trackS, unfold)
            let op = lerp(i === 0 ? 1 : 0.86 - i * 0.14, Math.max(0.28, trackOp), unfold)

            cx = lerp(cx, gatherX, finaleBlend)
            cy = lerp(cy, gatherY, finaleBlend)
            cr = lerp(cr, gatherR, finaleBlend)
            cs = lerp(cs, gatherS, finaleBlend)
            op = lerp(op, 1, finaleBlend)

            card.style.transform = `translate3d(${cx}px, ${cy}px, 0) rotate(${cr}deg) scale(${cs})`
            card.style.opacity = String(op)
            card.style.zIndex = String(
              finaleBlend > 0.5
                ? i === 1
                  ? 5
                  : 3 + i
                : Math.round(10 - dist * 3 - (unfold < 0.3 ? i * 2 : 0)),
            )

            const label = ventureLabelRefs.current[i]
            if (label) {
              const activeAmt = 1 - clamp01(Math.abs(i - slideIdx) * 1.4)
              label.style.transform = `translate3d(0, ${(i - slideIdx) * 115}%, 0)`
              label.style.opacity = String(activeAmt * (1 - finaleBlend))
            }
          })

          // Right-side overview (Image 2) glides out left as horizontal chapter track starts RIGHT HERE
          if (philContent) {
            const enter = smoothstep((b - 0.72) / 0.24)
            const leave = smoothstep((h - 0.04) / 0.16)
            philContent.style.opacity = String(enter * (1 - leave))
            philContent.style.transform = `translate3d(${(1 - enter) * 44 - leave * 88}px, -50%, 0)`
            philContent.style.pointerEvents = enter > 0.6 && leave < 0.5 ? 'auto' : 'none'
          }

          if (vTrack) {
            const trackIn = smoothstep((h - 0.08) / 0.14)
            const pw = vTrack.clientWidth || 640
            const trackOffset = -slideIdx * pw - finaleBlend * pw * 0.65
            vTrack.style.opacity = String(trackIn * (1 - finaleBlend))
            vTrack.style.transform = `translate3d(${trackOffset}px, 0, 0)`
            vTrack.style.pointerEvents = trackIn > 0.4 && finaleBlend < 0.5 ? 'auto' : 'none'

            venturePanelRefs.current.forEach((panel, i) => {
              if (!panel) return
              const d = i - slideIdx
              const heading = panel.querySelector<HTMLElement>('.op-ch-heading')
              const desc = panel.querySelector<HTMLElement>('.op-ch-body')
              if (heading) heading.style.transform = `translate3d(${d * 40}px, 0, 0)`
              if (desc) desc.style.transform = `translate3d(${d * 76}px, 0, 0)`
            })
          }

          if (vFinale) {
            const exitLift = smoothstep((h - 0.90) / 0.10)
            vFinale.style.opacity = String(finaleBlend)
            vFinale.style.transform = `translate3d(0, ${(1 - finaleBlend) * 32 - exitLift * 36}px, 0)`
            vFinale.style.pointerEvents = finaleBlend > 0.6 ? 'auto' : 'none'
          }
        }

        function renderFrame() {
          const masterP = state.progress
          const indP = clamp01(masterP / PHILOSOPHY_SPLIT)

          updateIndicator(indP, masterP)
          paintPhilosophyHandoff(masterP)

          if (!ready) return
          // Skip WebGL rendering once fully handed off to DOM Philosophy stack
          if (masterP > PHILOSOPHY_SPLIT + 0.09) return

          smoothPtr.x += (pointerTarget.current.x - smoothPtr.x) * 0.1
          smoothPtr.y += (pointerTarget.current.y - smoothPtr.y) * 0.1
          smoothPtr.active += (pointerTarget.current.active - smoothPtr.active) * 0.1

          const compact = viewport!.clientWidth < 520
          const baseDist = compact
            ? 7.8
            : Math.max(5.85, 6.95 / Math.max(0.88, camera.aspect * 0.96))

          const hoverZoom = smoothPtr.active * 0.24
          camera.position.set(
            smoothPtr.x * 0.42,
            smoothPtr.y * 0.30,
            baseDist - hoverZoom,
          )
          camera.lookAt(0, 0, 0)

          let nextIndustry = 0
          const hoveredInd = hoveredRowRef.current
          for (let i = 0; i < CARD_COUNT; i++) {
            nextIndustry = evaluateCardPose(i, indP, pose)
            const { mesh, aspect } = rigs[i]
            const u = mesh.material.uniforms

            const matchesHoverRow = hoveredInd !== null && CARD_INDUSTRY_MAP[i] === hoveredInd
            const cardHover = Math.max(
              matchesHoverRow ? 0.85 : 0,
              i === nextIndustry ? smoothPtr.active * 0.95 : smoothPtr.active * 0.25,
            )

            const hx = smoothPtr.y * 0.08 * smoothPtr.active
            const hy = smoothPtr.x * 0.10 * smoothPtr.active
            const hzLift = cardHover * 0.08

            mesh.position.set(pose.x, pose.y, pose.z + hzLift)
            mesh.rotation.set(pose.rx + hx, pose.ry + hy, pose.rz)
            mesh.scale.set(
              pose.sx * (1 + cardHover * 0.025),
              pose.sy * (1 + cardHover * 0.025),
              1,
            )
            mesh.visible = pose.opacity > 0.012
            mesh.renderOrder = Math.round((pose.z + pose.depthBias + 14) * 100)

            const cardAspect = pose.sx / Math.max(0.01, pose.sy)
            const ratio = cardAspect / Math.max(0.01, aspect)
            u.crop.value.set(Math.min(1, ratio), Math.min(1, 1 / ratio))
            u.cardAspect.value = cardAspect
            u.bendX.value = pose.bendX
            u.bendY.value = pose.bendY
            u.light.value = pose.light
            u.opacity.value = pose.opacity
            u.sheen.value = pose.sheen + smoothPtr.x * 0.35 * smoothPtr.active
            u.hover.value = cardHover
            u.maskX.value = pose.maskX
          }

          renderer.render(scene, camera)

          if (nextIndustry !== lastActive) {
            lastActive = nextIndustry
            setActiveIndex(nextIndustry)
          }
        }

        function resize() {
          if (!viewport) return
          const w = viewport.clientWidth
          const h = viewport.clientHeight
          if (!w || !h) return
          renderer.setSize(w, h, false)
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          measureRows()
          renderFrame()
        }

        const onPointerMove = (e: PointerEvent) => {
          const rect = rightStage.getBoundingClientRect()
          if (!rect.width || !rect.height) return
          const px = (e.clientX - rect.left) / rect.width
          const py = (e.clientY - rect.top) / rect.height
          pointerTarget.current.x = px * 2 - 1
          pointerTarget.current.y = -(py * 2 - 1)
          pointerTarget.current.active = 1
          rightStage.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
          rightStage.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
        }
        const onPointerLeave = () => {
          pointerTarget.current.x = 0
          pointerTarget.current.y = 0
          pointerTarget.current.active = 0
        }
        const onWindowPointerMove = (e: PointerEvent) => {
          if (document.documentElement.dataset.fiPinned !== 'true') return
          if (e.clientY < 64) {
            document.documentElement.dataset.fiHeaderPeek = 'true'
          } else if (e.clientY > 92) {
            delete document.documentElement.dataset.fiHeaderPeek
          }
        }
        rightStage.addEventListener('pointermove', onPointerMove)
        rightStage.addEventListener('pointerleave', onPointerLeave)
        window.addEventListener('pointermove', onWindowPointerMove, { passive: true })

        gsap.ticker.add(renderFrame)

        INDUSTRIES.forEach((industry, idx) => {
          const tex = loader.load(
            industry.image,
            (loaded) => {
              if (disposed) return
              loaded.colorSpace = THREE.SRGBColorSpace
              loaded.anisotropy = maxAniso
              loaded.minFilter = THREE.LinearMipmapLinearFilter
              loaded.magFilter = THREE.LinearFilter
              loadedCount += 1

              if (loadedCount === INDUSTRIES.length) {
                rigs.forEach((rig, cardIdx) => {
                  const source = textures[CARD_INDUSTRY_MAP[cardIdx]]
                  const img = source.image as HTMLImageElement
                  rig.aspect = img.width / img.height
                  rig.mesh.material.uniforms.photo.value = source
                })
                ready = true
                resize()
                viewport.dataset.ready = 'true'
              }
            },
            undefined,
            () => {
              if (!disposed) setWebglFailed(true)
            },
          )
          textures[idx] = tex
        })

        const ro = new ResizeObserver(resize)
        ro.observe(viewport)
        measureRows()

        // Single continuous timeline: Frontier Industries (0..0.68) → Our Philosophy (0.68..1.0)
        const tween = gsap.to(state, {
          progress: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: stage,
            pin: true,
            start: 'top top',
            end: () => `+=${Math.round(window.innerHeight * 12.2)}`,
            scrub: 0.72,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: () => {
              isPinned = true
              applyNavTheme(state.progress > PHILOSOPHY_SPLIT + 0.02, true)
            },
            onEnterBack: () => {
              isPinned = true
              applyNavTheme(state.progress > PHILOSOPHY_SPLIT + 0.02, true)
            },
            onLeave: () => {
              isPinned = false
              applyNavTheme(false, false)
            },
            onLeaveBack: () => {
              isPinned = false
              applyNavTheme(false, false)
            },
            onRefresh: () => {
              measureRows()
              renderFrame()
            },
          },
        })

        const refreshRaf = requestAnimationFrame(() => ScrollTrigger.refresh())

        jumpRef.current = (idx: number) => {
          const st = tween.scrollTrigger
          if (!st) return
          const targetY = st.start + INDUSTRY_STOPS[idx] * PHILOSOPHY_SPLIT * (st.end - st.start)
          window.scrollTo({ top: targetY, behavior: 'smooth' })
        }

        jumpPhilosophyRef.current = () => {
          const st = tween.scrollTrigger
          if (!st) return
          const targetY = st.start + HORIZONTAL_START * (st.end - st.start)
          window.scrollTo({ top: targetY, behavior: 'smooth' })
        }

        return () => {
          disposed = true
          cancelAnimationFrame(refreshRaf)
          applyNavTheme(false, false)
          gsap.ticker.remove(renderFrame)
          rightStage.removeEventListener('pointermove', onPointerMove)
          rightStage.removeEventListener('pointerleave', onPointerLeave)
          window.removeEventListener('pointermove', onWindowPointerMove)
          ro.disconnect()
          jumpRef.current = (i: number) => setActiveIndex(i)
          tween.scrollTrigger?.kill()
          tween.kill()
          rigs.forEach(({ mesh }) => mesh.material.dispose())
          sharedGeo.dispose()
          textures.forEach((t) => t?.dispose())
          renderer.dispose()
          if (renderer.domElement.parentNode === viewport) {
            viewport.removeChild(renderer.domElement)
          }
          delete viewport.dataset.ready
        }
      },
    )

    return cleanup
  }, [reduced, webglFailed])

  return (
    <section
      id="industries"
      ref={sectionRef}
      aria-labelledby="industries-heading"
      className="fi-section"
    >
      {/* Anchor target for return links */}
      <span id="industries-end" className="fip-anchor" aria-hidden="true" />

      <div ref={stageRef} className="fi-stage">
        {/* Continuous white backdrop (fades in seamlessly after Semiconductor 06 / 06) */}
        <div ref={philBgRef} className="fip-bg" aria-hidden="true" />

        <div ref={gridRef} className="fi-grid">
          {/* ── LEFT (42%): Frontier Industries stationary navigation & content */}
          <div ref={leftRef} className="fi-left">
            <span className="fi-ruler" aria-hidden="true" />
            <div className="fi-left-top">
              <p className="ax-label">01 / Under exploration</p>
              <h2 id="industries-heading" className="fi-title">
                Frontier industries
              </h2>
            </div>

            <div
              ref={listRef}
              className="fi-list"
              role="group"
              aria-label="Choose an industry"
            >
              <span
                ref={indicatorRef}
                className="fi-indicator"
                aria-hidden="true"
              />
              {INDUSTRIES.map((item, i) => {
                const isActive = i === activeIndex
                return (
                  <button
                    key={item.slug}
                    type="button"
                    className="fi-row"
                    aria-pressed={isActive}
                    onClick={() => jumpRef.current(i)}
                    onMouseEnter={() => {
                      hoveredRowRef.current = i
                    }}
                    onMouseLeave={() => {
                      hoveredRowRef.current = null
                    }}
                  >
                    <small className="fi-row-num">{item.number}</small>
                    <span className="fi-row-arrow" aria-hidden="true">
                      →
                    </span>
                    <span className="fi-row-label">
                      {item.title.toLowerCase()}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="fi-active-meta" aria-live="polite">
              <div className="fi-active-copy">
                <p className="fi-active-title">
                  {current.title.toLowerCase()}
                </p>
                <p className="fi-active-desc">{current.description}</p>
              </div>
              <button
                type="button"
                className="fi-read-btn"
                aria-label={`Read ${current.title} brief`}
                aria-haspopup="dialog"
                onClick={() => openBrief(current)}
              >
                Read brief <Arrow />
              </button>
            </div>

            <p className="fi-disclaimer">
              {BRAND_CONTENT.industries.mandatoryDisclaimer}
            </p>
          </div>

          {/* ── RIGHT (58%): Edge-to-edge 3D choreography stage */}
          <div
            ref={rightStageRef}
            className="fi-right"
            onClick={() => openBrief(current)}
            role="button"
            tabIndex={0}
            aria-label={`Inspect ${current.title} brief`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                openBrief(current)
              }
            }}
          >
            <div ref={stageTopRef} className="fi-stage-top">
              <button
                type="button"
                className="fi-all-briefs"
                onClick={(e) => {
                  e.stopPropagation()
                  onNavigate('/industries')
                }}
              >
                All briefs <Arrow />
              </button>
            </div>

            <div
              ref={viewportRef}
              className="fi-viewport"
              data-fallback={reduced || webglFailed ? 'true' : undefined}
            >
              {(reduced || webglFailed) && (
                <img
                  src={current.image}
                  alt={current.imageAlt}
                  className="fi-fallback-img"
                />
              )}
            </div>
          </div>
        </div>

        {/* ── CONTINUOUS OUR PHILOSOPHY FINALE (same pinned stage — zero break!) */}
        <div ref={philFrameRef} className="fip-left-frame" aria-hidden="true">
          <div ref={ventureViewportRef} className="fip-venture-viewport">
            {VENTURE_IMAGES.map((v, i) => (
              <div
                key={v.id}
                ref={(el) => {
                  ventureCardRefs.current[i] = el
                }}
                className="op-card"
              >
                <img src={v.image} alt={v.alt} className="op-card-img" />
              </div>
            ))}
          </div>
          <div ref={ventureLabelMaskRef} className="op-box-label-mask fip-venture-label-mask" aria-live="polite">
            {VENTURE_IMAGES.map((v, i) => (
              <span
                key={v.id}
                ref={(el) => {
                  ventureLabelRefs.current[i] = el
                }}
                className="op-box-label"
              >
                {v.name}
              </span>
            ))}
          </div>
        </div>

        <div ref={philStackRef} className="fip-stack" aria-hidden="true">
          {INDUSTRIES.map((item) => (
            <div key={item.slug} className="fip-card">
              <img src={item.image} alt="" className="fip-card-img" />
            </div>
          ))}
        </div>

        {/* Dual-layer oversized statement: pure BLACK on white bg, pure WHITE clipped to cards */}
        <div ref={philTextBlackRef} className="fip-marquee-text fip-marquee-black" aria-hidden="true">
          {PHILOSOPHY_STATEMENT}
        </div>
        <div ref={philTextWhiteWrapRef} className="fip-marquee-white-clip" aria-hidden="true">
          <div ref={philTextWhiteRef} className="fip-marquee-text fip-marquee-white">
            {PHILOSOPHY_STATEMENT}
          </div>
        </div>

        {/* Full Our Philosophy + sleek expandable venture rows */}
        <div ref={philContentRef} className="fip-content">
          <p className="fip-label">Our philosophy</p>
          <h2 className="fip-heading">
            IDEAS ARE THE BEGINNING.
            <br />
            EXECUTION BUILDS THE FUTURE.
          </h2>
          <p className="fip-lead">
            {BRAND_CONTENT.philosophy.body}
          </p>

          <div className="fip-venture-rows">
            {VENTURES.map((v, i) => {
              const isOpen = expandedVenture === i
              return (
                <button
                  key={v.id}
                  type="button"
                  className="fip-venture-row"
                  data-open={isOpen || undefined}
                  aria-expanded={isOpen}
                  onMouseEnter={() => setExpandedVenture(i)}
                  onFocus={() => setExpandedVenture(i)}
                  onClick={() => {
                    if (isOpen) {
                      onNavigate(v.route)
                    } else {
                      setExpandedVenture(i)
                    }
                  }}
                >
                  <span className="fip-vr-left">
                    <span className="fip-vr-name">{v.name}</span>
                    {isOpen && <span className="fip-vr-sub">{v.category}</span>}
                  </span>
                  <span className="fip-vr-right">
                    {isOpen ? v.summary : v.category}
                  </span>
                  <span className="fip-vr-icon" aria-hidden="true">
                    {isOpen ? '—' : '→'}
                  </span>
                </button>
              )
            })}
          </div>

          <button
            type="button"
            className="fip-text-cta"
            onClick={() => onNavigate('/company')}
          >
            <span>Inside AINTRIX</span>
            <Arrow />
          </button>
        </div>

        {/* Inline horizontal editorial chapters starting directly from the black-box handoff */}
        <div className="fip-right-track-host">
          <div ref={ventureTrackRef} className="op-track">
            {VENTURE_IMAGES.map((ch, i) => (
              <article
                key={ch.id}
                ref={(el) => {
                  venturePanelRefs.current[i] = el
                }}
                className="op-panel"
              >
                <p className="op-ch-meta">
                  <span>{ch.index} / 03</span>
                  <span className="op-ch-sep" aria-hidden="true" />
                  <span>{ch.category}</span>
                </p>
                <h3 className="op-ch-heading">{ch.name}</h3>
                <p className="op-ch-body">{ch.summary}</p>
                <ul className="op-ch-pillars">
                  {ch.pillars.map((pillar) => (
                    <li key={pillar}>{pillar}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="op-ch-cta"
                  onClick={() => onNavigate(ch.route)}
                >
                  Explore {ch.name} <Arrow />
                </button>
              </article>
            ))}
          </div>

          <div ref={ventureFinaleRef} className="op-finale-copy">
            <p className="op-eyebrow">Ecosystem alignment</p>
            <h3 className="op-finale-heading">
              ONE VISION.
              <br />
              DISTINCT CAPABILITIES.
            </h3>
            <p className="op-main-lead">
              Three distinct structures operating on shared discipline — origination,
              creative infrastructure, and enterprise systems moving as one ecosystem.
            </p>
            <button
              type="button"
              className="op-ch-cta"
              onClick={() => onNavigate('/company')}
            >
              Inside AINTRIX <Arrow />
            </button>
          </div>
        </div>

        {/* Continuous bottom scroll-progress hairline */}
        <div className="fi-progress-track" aria-hidden="true">
          <span ref={progressBarRef} className="fi-progress-bar" />
        </div>
      </div>

      <CinematicIndustryBrief
        industry={selectedIndustry}
        originRect={briefOriginRect}
        onBack={() => setSelectedIndustry(null)}
        onExitToNextSection={exitToNextSection}
      />
    </section>
  )
}
