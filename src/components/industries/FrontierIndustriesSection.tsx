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
import { BRAND_CONTENT, INDUSTRIES, type AppRoute, type IndustrySpec } from '@/data/aintrixData'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const FORMATION_LABELS = [
  'CURVED CAROUSEL',
  'ORBITAL RING',
  '3D GRID',
  'CYLINDRICAL ROLL',
  'CARD FIELD',
  'DEPTH TRAIL',
] as const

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
  const rightStageRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const progressBarRef = useRef<HTMLSpanElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const jumpRef = useRef<(index: number) => void>(() => {})

  // Shared pointer hover state (mutated without causing React re-renders)
  const pointerTarget = useRef({ x: 0, y: 0, active: 0 })
  const hoveredRowRef = useRef<number | null>(null)

  const [activeIndex, setActiveIndex] = useState(0)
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
      const next = document.getElementById('philosophy')
      if (next) {
        next.scrollIntoView({ behavior: 'smooth' })
      }
    })
  }

  const reduced = useReducedMotion()
  const current = INDUSTRIES[activeIndex]

  useEffect(() => {
    if (reduced || webglFailed) {
      jumpRef.current = (i: number) => setActiveIndex(i)
    }
  }, [reduced, webglFailed])

  useLayoutEffect(() => {
    const stage = stageRef.current
    const rightStage = rightStageRef.current
    const viewport = viewportRef.current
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
        // Tighter FOV + closer camera fills 75–90% of the right-side stage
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

        function measureRows() {
          const list = listRef.current
          if (!list) return
          const buttons = Array.from(list.querySelectorAll<HTMLButtonElement>('.fi-row'))
          rowCenters = buttons.map((btn) => btn.offsetTop + btn.offsetHeight / 2)
        }

        function updateIndicator(p: number) {
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, p))})`
          }
          const dot = indicatorRef.current
          if (!dot || rowCenters.length === 0) return
          const f = evaluateIndicatorPosition(p)
          const i0 = Math.floor(f)
          const i1 = Math.min(rowCenters.length - 1, i0 + 1)
          const frac = f - i0
          const y = rowCenters[i0] + (rowCenters[i1] - rowCenters[i0]) * frac
          dot.style.transform = `translate3d(0, ${y}px, 0)`
        }

        function renderFrame() {
          const p = state.progress
          updateIndicator(p)
          if (!ready) return

          // Smoothly damp pointer hover parallax inside the single GSAP ticker loop
          smoothPtr.x += (pointerTarget.current.x - smoothPtr.x) * 0.1
          smoothPtr.y += (pointerTarget.current.y - smoothPtr.y) * 0.1
          smoothPtr.active += (pointerTarget.current.active - smoothPtr.active) * 0.1

          const compact = viewport!.clientWidth < 520
          const baseDist = compact
            ? 7.8
            : Math.max(5.85, 6.95 / Math.max(0.88, camera.aspect * 0.96))

          // Subtle cursor-driven camera orbit & hover zoom-in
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
            nextIndustry = evaluateCardPose(i, p, pose)
            const { mesh, aspect } = rigs[i]
            const u = mesh.material.uniforms

            const matchesHoverRow = hoveredInd !== null && CARD_INDUSTRY_MAP[i] === hoveredInd
            const cardHover = Math.max(
              matchesHoverRow ? 0.85 : 0,
              i === nextIndustry ? smoothPtr.active * 0.95 : smoothPtr.active * 0.25,
            )

            // Gently tilt cards toward cursor on hover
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

        // Pointer hover tracking on the right-side visual stage + ambient spotlight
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
        // Smoothly peek the navbar back down if cursor approaches the top edge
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

        // Hook into the existing GSAP ticker so hover damping animates silky smooth
        gsap.ticker.add(renderFrame)

        // Preload all 6 existing monochrome industry images eagerly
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

        const setPinnedFlag = (active: boolean) => {
          if (active) {
            document.documentElement.dataset.fiPinned = 'true'
          } else {
            delete document.documentElement.dataset.fiPinned
            delete document.documentElement.dataset.fiHeaderPeek
          }
        }

        // Single unified scroll-scrubbed timeline pinning the entire section
        const tween = gsap.to(state, {
          progress: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: stage,
            pin: true,
            start: 'top top',
            end: () => `+=${Math.round(window.innerHeight * 6.4)}`,
            scrub: 0.72,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: () => setPinnedFlag(true),
            onEnterBack: () => setPinnedFlag(true),
            onLeave: () => setPinnedFlag(false),
            onLeaveBack: () => setPinnedFlag(false),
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
          const targetY = st.start + INDUSTRY_STOPS[idx] * (st.end - st.start)
          window.scrollTo({ top: targetY, behavior: 'smooth' })
        }

        return () => {
          disposed = true
          cancelAnimationFrame(refreshRaf)
          setPinnedFlag(false)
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
      <div ref={stageRef} className="fi-stage">
        <div className="fi-grid">
          {/* ── LEFT (42%): Stationary content, industry navigation, active brief & disclaimer */}
          <div className="fi-left">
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

          {/* ── RIGHT (58%): Dominant, edge-to-edge 3D choreography stage with hover parallax */}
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
            <div className="fi-stage-top">
              <span className="fi-counter">
                <span>{current.number} / 06</span>
                <span className="fi-counter-sep" aria-hidden="true" />
                <span className="fi-counter-phase">{FORMATION_LABELS[activeIndex]}</span>
              </span>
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
