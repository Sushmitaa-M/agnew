import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import * as THREE from 'three'
import { getGsap } from '@/animations/gsap'
import { getIndustryBriefStory } from './industryBriefData'
import { BRAND_CONTENT, INDUSTRIES, type IndustrySpec } from '@/data/aintrixData'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export interface CinematicBriefOrigin {
  left: number
  top: number
  width: number
  height: number
}

interface CinematicIndustryBriefProps {
  industry: IndustrySpec | null
  originRect: CinematicBriefOrigin | null
  onBack: () => void
  onExitToNextSection: () => void
}

const WARP_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

/**
 * Full-screen hyperbolic hourglass / concave "Bend" warp shader inspired by the
 * uploaded distortion reference. The active industry image stays dead center,
 * pinches tightly at the waist while flaring wide at the top and bottom,
 * draws crisp dark architectural panel dividers, pauses to showcase the
 * industry details, then unbends smoothly into the white editorial layout.
 */
const WARP_FRAGMENT = /* glsl */ `
  uniform sampler2D uCenter;
  uniform sampler2D uPrev;
  uniform sampler2D uNext;
  uniform vec2 uRes;
  uniform vec2 uCenterAspect;
  uniform vec2 uSideAspect;
  uniform float uBend;
  uniform float uBgWhite;
  uniform float uAlpha;
  uniform float uPrism;
  uniform float uZoom;
  uniform float uShiftX;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv, float imgAspect, float panelAspect) {
    vec2 p = uv - 0.5;
    float r = panelAspect / max(0.001, imgAspect);
    vec2 c = vec2(min(1.0, r), min(1.0, 1.0 / r));
    return p * c + 0.5;
  }

  vec3 samplePanel(int idx, vec2 localUv, float panelAspect) {
    vec2 uv = idx == 0
      ? coverUv(localUv, uCenterAspect.x, panelAspect)
      : coverUv(localUv, uSideAspect.x, panelAspect);
    vec3 tex = idx == 0
      ? texture2D(uCenter, clamp(uv, 0.0, 1.0)).rgb
      : (idx < 0
          ? texture2D(uPrev, clamp(uv, 0.0, 1.0)).rgb
          : texture2D(uNext, clamp(uv, 0.0, 1.0)).rgb);
    float luma = dot(tex, vec3(0.299, 0.587, 0.114));
    luma = clamp((luma - 0.5) * 1.12 + 0.5, 0.0, 1.0);
    return vec3(luma);
  }

  vec3 sampleStrip(vec2 p, float panelAspect) {
    // 3 adjacent panels with thick curved architectural divider gaps during warp
    float px = p.x / uZoom + uShiftX;
    float gap = mix(0.0, 0.068, uBend);
    float halfPanel = 0.52;

    if (abs(p.y) > 0.5 + mix(0.0, 0.65, uBend)) {
      return mix(vec3(0.02), vec3(0.98), uBgWhite);
    }

    float absX = abs(px);
    // Crisp dark architectural frame bands separating panels (echoing reference image)
    float divider = step(halfPanel, absX) * step(absX, halfPanel + gap);
    if (divider > 0.5) {
      return mix(vec3(0.025), vec3(0.04), uBgWhite);
    }

    // Center hero panel (exact selected industry)
    if (absX < halfPanel) {
      vec2 localUv = vec2((px + halfPanel) / (halfPanel * 2.0), p.y + 0.5);
      return samplePanel(0, localUv, panelAspect);
    }

    // Left / right neighbor industry panels bending outward during warp
    float sideWidth = 1.05;
    if (px < -halfPanel - gap) {
      float lx = (px + halfPanel + gap) / sideWidth + 1.0;
      if (lx < 0.0) return mix(vec3(0.02), vec3(0.98), uBgWhite);
      vec2 localUv = vec2(lx, p.y + 0.5);
      return samplePanel(-1, localUv, panelAspect);
    } else {
      float rx = (px - halfPanel - gap) / sideWidth;
      if (rx > 1.0) return mix(vec3(0.02), vec3(0.98), uBgWhite);
      vec2 localUv = vec2(rx, p.y + 0.5);
      return samplePanel(1, localUv, panelAspect);
    }
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float screenAspect = uRes.x / max(1.0, uRes.y);

    // Hyperbolic concave waist pinch (matches "Bend 87%" reference silhouette)
    float yNorm = centered.y * 2.0;          // -1 (bottom) .. +1 (top)
    float y2 = yNorm * yNorm;
    float waistFactor = 1.0 + uBend * (2.55 - 2.38 * y2);
    float vertCurve = 1.0 - uBend * (0.28 * abs(centered.x) + 0.06);

    vec2 warped = vec2(centered.x * waistFactor, centered.y * vertCurve);

    // Subtle horizontal panel aspect matching stage proportions
    float panelAspect = screenAspect * 0.72;

    // Subtle optical prism chromatic split along the outer warped edges
    float edgeMask = smoothstep(0.12, 0.52, abs(centered.x)) * uPrism * uBend;
    vec2 chromaOffset = vec2(edgeMask * 0.016, edgeMask * 0.004);

    vec3 colR = sampleStrip(warped + chromaOffset, panelAspect);
    vec3 colG = sampleStrip(warped, panelAspect);
    vec3 colB = sampleStrip(warped - chromaOffset, panelAspect);
    vec3 color = vec3(colR.r, colG.g, colB.b);

    // Subtle vignette darkening around extreme waist corners when un-bent background is dark
    float radial = smoothstep(1.35, 0.2, length(centered * vec2(1.0, 0.85)));
    color *= mix(0.88 + 0.12 * radial, 1.0, uBgWhite);

    gl_FragColor = vec4(color, uAlpha);
    #include <colorspace_fragment>
  }
`

/**
 * Shared eager texture cache so clicking "Read brief" draws the very first
 * WebGL squeeze frame instantaneously with zero network or decode pause.
 */
const preloadedImages = new Map<string, HTMLImageElement>()
let warmStarted = false
function warmIndustryImages() {
  if (warmStarted || typeof window === 'undefined') return
  warmStarted = true
  INDUSTRIES.forEach((item) => {
    const img = new Image()
    img.decoding = 'async'
    img.src = item.image
    preloadedImages.set(item.image, img)
  })
}

export function CinematicIndustryBrief(props: CinematicIndustryBriefProps) {
  useEffect(() => {
    warmIndustryImages()
  }, [])
  if (!props.industry) return null
  return (
    <CinematicIndustryBriefInner
      key={props.industry.slug}
      industry={props.industry}
      originRect={props.originRect}
      onBack={props.onBack}
      onExitToNextSection={props.onExitToNextSection}
    />
  )
}

function CinematicIndustryBriefInner({
  industry,
  onBack,
  onExitToNextSection,
}: {
  industry: IndustrySpec
  originRect: CinematicBriefOrigin | null
  onBack: () => void
  onExitToNextSection: () => void
}) {
  const reduced = useReducedMotion()
  const overlayRef = useRef<HTMLDivElement>(null)
  const bgRef = useRef<HTMLDivElement>(null)
  const warpHostRef = useRef<HTMLDivElement>(null)
  const warpTitleRef = useRef<HTMLDivElement>(null)
  const contentShellRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)
  const closingRef = useRef(false)
  const exitFiredRef = useRef(false)

  const [phase, setPhase] = useState<'opening' | 'ready' | 'closing'>(() =>
    reduced ? 'ready' : 'opening',
  )
  const [activeChapter, setActiveChapter] = useState(0)
  const [stripProgress, setStripProgress] = useState(0)

  const story = useMemo(() => getIndustryBriefStory(industry), [industry])

  const setLightNav = useCallback((enabled: boolean) => {
    const root = document.documentElement
    if (enabled) {
      root.dataset.fiLightNav = 'true'
      delete root.dataset.fiPinned
      delete root.dataset.fiHeaderPeek
    } else {
      delete root.dataset.fiLightNav
    }
  }, [])

  // Preload all chapter images when a brief opens
  useEffect(() => {
    story.chapters.forEach((ch) => {
      const img = new Image()
      img.src = ch.image
    })
  }, [story])

  // Lock background page scroll while brief overlay is active
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closingRef.current = false
    exitFiredRef.current = false
    if (scrollerRef.current) scrollerRef.current.scrollTop = 0

    return () => {
      document.body.style.overflow = prevOverflow
      delete document.documentElement.dataset.fiLightNav
    }
  }, [industry.slug])

  // Opening WebGL Hourglass Bend → Pause with Industry Details → Unbend into White Editorial Layout
  useLayoutEffect(() => {
    const bg = bgRef.current
    const host = warpHostRef.current
    const warpTitle = warpTitleRef.current
    const shell = contentShellRef.current
    if (!bg || !host || !shell) return

    if (reduced) {
      setLightNav(true)
      bg.style.backgroundColor = '#fafaf8'
      shell.style.opacity = '1'
      shell.style.transform = 'none'
      host.style.display = 'none'
      return
    }

    const { gsap } = getGsap()
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch {
      // Fallback: reveal white editorial layout directly if WebGL unavailable
      setLightNav(true)
      bg.style.backgroundColor = '#fafaf8'
      shell.style.opacity = '1'
      host.style.display = 'none'
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setSize(window.innerWidth, window.innerHeight, false)
    renderer.domElement.className = 'cb-warp-canvas'
    host.innerHTML = ''
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    const idx = Math.max(0, INDUSTRIES.findIndex((item) => item.slug === industry.slug))
    const prevIndustry = INDUSTRIES[(idx - 1 + INDUSTRIES.length) % INDUSTRIES.length]
    const nextIndustry = INDUSTRIES[(idx + 1) % INDUSTRIES.length]

    const makeCachedTexture = (url: string, onReady?: (aspect: number) => void) => {
      const cached = preloadedImages.get(url)
      if (cached && cached.complete && cached.naturalWidth > 0) {
        const tex = new THREE.Texture(cached)
        tex.colorSpace = THREE.SRGBColorSpace
        tex.minFilter = THREE.LinearFilter
        tex.magFilter = THREE.LinearFilter
        tex.needsUpdate = true
        onReady?.(cached.naturalWidth / Math.max(1, cached.naturalHeight))
        return tex
      }
      const tex = loader.load(url, (t) => {
        const img = t.image as HTMLImageElement
        onReady?.(img.width / Math.max(1, img.height))
        draw()
      })
      tex.colorSpace = THREE.SRGBColorSpace
      tex.minFilter = THREE.LinearFilter
      tex.magFilter = THREE.LinearFilter
      return tex
    }

    const loader = new THREE.TextureLoader()
    const uniforms = {
      uCenter: { value: null as THREE.Texture | null },
      uPrev: { value: null as THREE.Texture | null },
      uNext: { value: null as THREE.Texture | null },
      uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uCenterAspect: { value: new THREE.Vector2(1.33, 1) },
      uSideAspect: { value: new THREE.Vector2(1.33, 1) },
      uBend: { value: 0.0 },
      uBgWhite: { value: 0.0 },
      uAlpha: { value: 1.0 },
      uPrism: { value: 0.0 },
      uZoom: { value: 1.0 },
      uShiftX: { value: 0.0 },
    }

    const centerTex = makeCachedTexture(industry.image, (a) => {
      uniforms.uCenterAspect.value.set(a, 1)
    })
    const prevTex = makeCachedTexture(prevIndustry.image, (a) => {
      uniforms.uSideAspect.value.set(a, 1)
    })
    const nextTex = makeCachedTexture(nextIndustry.image)
    uniforms.uCenter.value = centerTex
    uniforms.uPrev.value = prevTex
    uniforms.uNext.value = nextTex

    const geo = new THREE.PlaneGeometry(2, 2)
    const mat = new THREE.ShaderMaterial({
      vertexShader: WARP_VERTEX,
      fragmentShader: WARP_FRAGMENT,
      transparent: true,
      uniforms,
    })
    const quad = new THREE.Mesh(geo, mat)
    scene.add(quad)

    const anim = {
      bend: 0.06,
      bgWhite: 0.0,
      alpha: 1.0,
      prism: 0.12,
      zoom: 1.04,
      shiftX: 0.0,
    }

    function draw() {
      uniforms.uBend.value = anim.bend
      uniforms.uBgWhite.value = anim.bgWhite
      uniforms.uAlpha.value = anim.alpha
      uniforms.uPrism.value = anim.prism
      uniforms.uZoom.value = anim.zoom
      uniforms.uShiftX.value = anim.shiftX
      renderer.render(scene, camera)
    }

    const onResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight, false)
      uniforms.uRes.value.set(window.innerWidth, window.innerHeight)
      draw()
    }
    window.addEventListener('resize', onResize)

    gsap.set(bg, { backgroundColor: '#050505', opacity: 1 })
    gsap.set(shell, { opacity: 0, y: 24 })
    if (warpTitle) gsap.set(warpTitle, { opacity: 0, y: 18, scale: 0.96 })
    gsap.set(host, { display: 'block', opacity: 1 })

    const tl = gsap.timeline({
      onUpdate: draw,
      onComplete: () => {
        host.style.display = 'none'
        if (warpTitle) warpTitle.style.display = 'none'
        setPhase('ready')
      },
    })

    // 1. INSTANT squeeze/bend on frame 0 — zero pause on click
    tl.to(
      anim,
      {
        bend: 0.92,
        prism: 1.0,
        zoom: 0.92,
        duration: 0.44,
        ease: 'power3.inOut',
      },
      0,
    )

    // 2. Smoothly invert backdrop & navbar to crisp white mid-squeeze
    tl.to(
      bg,
      {
        backgroundColor: '#fafaf8',
        duration: 0.42,
        ease: 'power2.inOut',
        onStart: () => setLightNav(true),
      },
      0.16,
    )
    tl.to(anim, { bgWhite: 1.0, duration: 0.42, ease: 'power2.inOut' }, 0.16)

    // 3. Respective industry details glide cleanly through peak squeeze (no dead stop)
    if (warpTitle) {
      tl.to(
        warpTitle,
        { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: 'power3.out' },
        0.28,
      )
      tl.to(
        warpTitle,
        { opacity: 0, y: -18, scale: 1.02, duration: 0.24, ease: 'power2.in' },
        0.72,
      )
    }

    // 4. Seamlessly unbend & reveal the crisp white editorial storytelling layout
    tl.to(
      anim,
      {
        bend: 0.0,
        prism: 0.0,
        zoom: 1.0,
        shiftX: 0.0,
        duration: 0.56,
        ease: 'expo.out',
      },
      0.56,
    )
    tl.to(
      shell,
      { opacity: 1, y: 0, duration: 0.48, ease: 'power3.out' },
      0.64,
    )
    tl.to(anim, { alpha: 0.0, duration: 0.28, ease: 'power2.out' }, 0.86)

    draw()

    return () => {
      window.removeEventListener('resize', onResize)
      tl.kill()
      centerTex.dispose()
      prevTex.dispose()
      nextTex.dispose()
      geo.dispose()
      mat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement)
      }
    }
  }, [industry.slug, industry.image, reduced, setLightNav])

  // Reverse cleanly back to Frontier Industries
  const handleBack = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    setPhase('closing')

    const bg = bgRef.current
    const shell = contentShellRef.current
    if (reduced || !bg || !shell) {
      setLightNav(false)
      onBack()
      return
    }

    const { gsap } = getGsap()
    const tl = gsap.timeline({
      onComplete: () => {
        setLightNav(false)
        onBack()
      },
    })
    tl.to(shell, { opacity: 0, y: 18, duration: 0.24, ease: 'power2.in' }, 0)
    tl.to(
      bg,
      {
        backgroundColor: '#050505',
        opacity: 0,
        duration: 0.38,
        ease: 'power2.inOut',
        onStart: () => setLightNav(false),
      },
      0.08,
    )
  }, [reduced, onBack, setLightNav])

  // Seamless forward exit straight into #philosophy
  const handleExitNext = useCallback(() => {
    if (exitFiredRef.current || closingRef.current) return
    exitFiredRef.current = true
    closingRef.current = true
    setPhase('closing')

    const bg = bgRef.current
    const shell = contentShellRef.current
    if (reduced || !bg || !shell) {
      setLightNav(false)
      onExitToNextSection()
      return
    }

    const { gsap } = getGsap()
    const tl = gsap.timeline({
      onComplete: () => {
        setLightNav(false)
        onExitToNextSection()
      },
    })
    tl.to(shell, { opacity: 0, y: -28, duration: 0.28, ease: 'power2.in' }, 0)
    tl.to(
      bg,
      {
        backgroundColor: '#050505',
        opacity: 0,
        duration: 0.44,
        ease: 'power2.inOut',
        onStart: () => setLightNav(false),
      },
      0.1,
    )
  }, [reduced, onExitToNextSection, setLightNav])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleBack()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleBack])

  const handleScroll = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight)
    const p = Math.max(0, Math.min(1, el.scrollTop / maxScroll))
    setStripProgress(p)

    if (progressRef.current) {
      progressRef.current.style.transform = `scaleX(${p})`
    }

    const total = story.chapters.length
    const idx = Math.min(total - 1, Math.floor(p * total * 1.02))
    setActiveChapter((prev) => (prev === idx ? prev : idx))
  }, [story])

  const onWheelAtBottom = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      const el = scrollerRef.current
      if (!el || phase !== 'ready' || closingRef.current) return
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 4
      if (atBottom && e.deltaY > 28) {
        handleExitNext()
      }
    },
    [phase, handleExitNext],
  )

  const scrollToChapter = useCallback((idx: number) => {
    const el = scrollerRef.current
    if (!el) return
    const chapterNode = el.querySelector<HTMLElement>(`[data-chapter="${idx}"]`)
    if (!chapterNode) return
    el.scrollTo({
      top: Math.max(0, chapterNode.offsetTop - 96),
      behavior: 'smooth',
    })
  }, [])

  const chapter = story.chapters[activeChapter] ?? story.chapters[0]
  const totalChapters = story.chapters.length
  const continuousIndex = stripProgress * Math.max(1, totalChapters - 1)

  const overlay = (
    <div
      ref={overlayRef}
      className="cb-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`${story.headline} industry brief`}
      data-phase={phase}
    >
      {/* Seamless black → white backdrop */}
      <div ref={bgRef} className="cb-backdrop" aria-hidden="true" />

      {/* GPU WebGL Hourglass "Bend" Squeeze Warp Stage */}
      <div ref={warpHostRef} className="cb-warp-host" aria-hidden="true" />

      {/* Industry details revealed during the paused squeeze beat */}
      <div ref={warpTitleRef} className="cb-warp-details" aria-hidden="true">
        <span className="cb-warp-num">{industry.number} / 06</span>
        <p className="cb-warp-title">{story.headline}</p>
        <p className="cb-warp-desc">{industry.description}</p>
      </div>

      {/* Main white editorial scroll-driven storytelling layout */}
      <div ref={contentShellRef} className="cb-shell">
        <div className="cb-subbar">
          <button type="button" className="cb-back-btn" onClick={handleBack}>
            <span aria-hidden="true">←</span>
            <span>Back to industries</span>
          </button>

          <div className="cb-subbar-meta">
            <span>{story.eyebrow}</span>
            <span className="cb-subbar-sep" aria-hidden="true" />
            <span>
              {String(activeChapter + 1).padStart(2, '0')} /{' '}
              {String(totalChapters).padStart(2, '0')}
            </span>
          </div>

          <div className="cb-subbar-progress" aria-hidden="true">
            <span ref={progressRef} className="cb-subbar-progress-fill" />
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="cb-scroller"
          onScroll={handleScroll}
          onWheel={onWheelAtBottom}
        >
          <div className="cb-layout">
            {/* LEFT (54%): Pinned large visual stage with horizontal strip & transitions */}
            <div className="cb-left">
              <div className="cb-visual-frame" data-mode={chapter.mode}>
                <div
                  ref={stripRef}
                  className="cb-strip"
                  style={{
                    transform: `translate3d(${-continuousIndex * 84}%, 0, 0)`,
                  }}
                >
                  {story.chapters.map((ch, idx) => {
                    const dist = idx - continuousIndex
                    const absDist = Math.abs(dist)
                    const isFocused = idx === activeChapter

                    let transform = `scale(${Math.max(0.84, 1 - absDist * 0.14)})`
                    let clipPath = 'inset(0% 0% 0% 0% round 6px)'

                    if (ch.mode === 'mask') {
                      const reveal = Math.max(0, Math.min(1, 1 - absDist * 0.65))
                      clipPath = `inset(0% ${(1 - reveal) * 28}% 0% 0% round 6px)`
                    } else if (ch.mode === 'stack') {
                      transform = `perspective(1200px) rotateY(${dist * -10}deg) scale(${Math.max(0.86, 1 - absDist * 0.12)}) translateY(${absDist * 14}px)`
                    } else if (ch.mode === 'zoom') {
                      transform = `scale(${isFocused ? 1.04 : 0.88})`
                    } else if (ch.mode === 'gather') {
                      transform = `scale(${isFocused ? 0.96 : 0.85}) rotateZ(${dist * 1.6}deg)`
                    }

                    return (
                      <div
                        key={ch.number}
                        className="cb-panel"
                        data-focused={isFocused || undefined}
                        style={{
                          transform,
                          clipPath,
                          opacity: Math.max(0.32, 1 - absDist * 0.45),
                        }}
                      >
                        <img
                          src={ch.image}
                          alt={ch.caption}
                          style={{ objectPosition: ch.objectPosition ?? '50% 50%' }}
                          className="cb-panel-img"
                        />
                        <div className="cb-panel-overlay" />
                      </div>
                    )
                  })}
                </div>

                <div className="cb-visual-caption">
                  <span className="cb-visual-num">{chapter.number}</span>
                  <span>{chapter.caption}</span>
                </div>
              </div>
            </div>

            <div className="cb-ruler" aria-hidden="true" />

            {/* RIGHT (46%): Vertically scrolling editorial storytelling topics */}
            <div className="cb-right">
              <header className="cb-intro">
                <p className="cb-eyebrow">{story.eyebrow}</p>
                <h1 className="cb-headline">{story.headline}</h1>
                <p className="cb-lead">{story.lead}</p>
              </header>

              <div className="cb-chapters">
                {story.chapters.map((ch, idx) => {
                  const isActive = idx === activeChapter
                  return (
                    <article
                      key={ch.number}
                      data-chapter={idx}
                      className="cb-chapter"
                      data-active={isActive || undefined}
                      onClick={() => scrollToChapter(idx)}
                    >
                      <span className="cb-chapter-pill">{ch.number}</span>
                      <h2 className="cb-chapter-heading">{ch.heading}</h2>
                      <p className="cb-chapter-body">{ch.body}</p>
                      {ch.note && <p className="cb-chapter-note">{ch.note}</p>}
                    </article>
                  )
                })}
              </div>

              <footer className="cb-footer">
                <p className="cb-disclaimer">
                  {BRAND_CONTENT.industries.mandatoryDisclaimer}
                </p>
                <div className="cb-footer-actions">
                  <button type="button" className="cb-btn-dark" onClick={handleExitNext}>
                    Continue to Philosophy <span aria-hidden="true">↓</span>
                  </button>
                  <button type="button" className="cb-btn-light" onClick={handleBack}>
                    ← Back to industries
                  </button>
                </div>
              </footer>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  return createPortal(overlay, document.body)
}
