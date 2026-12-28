import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { getGsap } from '@/animations/gsap'
import { getIndustryBriefStory } from './industryBriefData'
import { BRAND_CONTENT, type IndustrySpec } from '@/data/aintrixData'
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

/**
 * Full-screen cinematic Read Brief experience.
 *
 * Opening sequence (triggered strictly on Read brief click):
 *   Stage A — Horizontal compression with subtle elastic bend (preserves vertical height)
 *   Stage B — Smooth black → white background & fixed navbar inversion
 *   Stage C — Wide panoramic expansion (≈88vw) → settle into pinned left storytelling stage
 *
 * Scroll storytelling:
 *   Vertical scrolling inside the pinned experience moves right-side editorial topics
 *   upward while driving horizontal image slides, mask wipes, depth stacks, and zooms
 *   inside the left visual stage. Reaching the end releases seamlessly into #philosophy.
 */
export function CinematicIndustryBrief(props: CinematicIndustryBriefProps) {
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
  originRect,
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
  const morphCardRef = useRef<HTMLDivElement>(null)
  const stageSlotRef = useRef<HTMLDivElement>(null)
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

  const story = useMemo(
    () => (industry ? getIndustryBriefStory(industry) : null),
    [industry],
  )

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
    if (!story) return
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

  // Unified opening animation timeline (Stage A → Stage B → Stage C)
  useLayoutEffect(() => {
    const bg = bgRef.current
    const morph = morphCardRef.current
    const shell = contentShellRef.current
    const slot = stageSlotRef.current
    if (!bg || !morph || !shell) return

    if (reduced) {
      setLightNav(true)
      bg.style.backgroundColor = '#fafaf8'
      shell.style.opacity = '1'
      shell.style.transform = 'none'
      morph.style.opacity = '0'
      return
    }

    const { gsap } = getGsap()
    const vw = window.innerWidth
    const vh = window.innerHeight

    const startRect: CinematicBriefOrigin = originRect ?? {
      left: vw * 0.44,
      top: vh * 0.1,
      width: vw * 0.52,
      height: vh * 0.78,
    }

    // Measure destination left storytelling slot (fallback to responsive estimate)
    const destRect = slot
      ? slot.getBoundingClientRect()
      : {
          left: Math.max(24, vw * 0.04),
          top: 120,
          width: vw * 0.48,
          height: vh * 0.68,
        }

    const wideW = Math.min(vw * 0.88, 1280)
    const wideH = Math.min(vh * 0.70, 680)
    const wideLeft = (vw - wideW) / 2
    const wideTop = (vh - wideH) / 2 + 24

    gsap.set(bg, { backgroundColor: '#050505', opacity: 0 })
    gsap.set(shell, { opacity: 0, x: 42 })
    gsap.set(morph, {
      display: 'block',
      opacity: 1,
      left: startRect.left,
      top: startRect.top,
      width: startRect.width,
      height: startRect.height,
      scaleX: 1,
      scaleY: 1,
      rotateY: 0,
      borderRadius: '14px',
      clipPath: 'inset(0% 0% 0% 0% round 14px)',
      transformPerspective: 1200,
      transformOrigin: 'center center',
    })

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(morph, { display: 'none', opacity: 0 })
        setPhase('ready')
      },
    })

    // Stage A: Horizontal inward compression while preserving vertical height + bend
    tl.to(bg, { opacity: 1, duration: 0.22, ease: 'power2.out' }, 0)
    tl.to(
      morph,
      {
        scaleX: 0.24,
        scaleY: 0.96,
        rotateY: -12,
        borderRadius: '38% / 12%',
        duration: 0.46,
        ease: 'power3.inOut',
      },
      0.02,
    )

    // Stage B: Smooth black → white transformation & white navbar switch
    tl.to(
      bg,
      {
        backgroundColor: '#fafaf8',
        duration: 0.56,
        ease: 'power2.inOut',
        onStart: () => setLightNav(true),
      },
      0.26,
    )

    // Stage C1: Wide panoramic horizontal expansion (≈88% viewport width)
    tl.to(
      morph,
      {
        left: wideLeft,
        top: wideTop,
        width: wideW,
        height: wideH,
        scaleX: 1,
        scaleY: 1,
        rotateY: 0,
        borderRadius: '10px',
        duration: 0.56,
        ease: 'expo.out',
      },
      0.48,
    )

    // Stage C2: Settle into left storytelling column while revealing right narrative
    tl.to(
      morph,
      {
        left: destRect.left,
        top: destRect.top,
        width: destRect.width,
        height: destRect.height,
        borderRadius: '8px',
        duration: 0.48,
        ease: 'power3.inOut',
      },
      0.96,
    )
    tl.to(
      shell,
      {
        opacity: 1,
        x: 0,
        duration: 0.52,
        ease: 'power3.out',
      },
      0.98,
    )
    tl.to(
      morph,
      {
        opacity: 0,
        duration: 0.2,
        ease: 'power2.out',
      },
      1.32,
    )

    return () => {
      tl.kill()
    }
  }, [industry.slug, originRect, reduced, setLightNav])

  // Graceful reverse back to dark Frontier Industries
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
    tl.to(shell, { opacity: 0, y: 18, duration: 0.26, ease: 'power2.in' }, 0)
    tl.to(
      bg,
      {
        backgroundColor: '#050505',
        opacity: 0,
        duration: 0.42,
        ease: 'power2.inOut',
        onStart: () => setLightNav(false),
      },
      0.1,
    )
  }, [reduced, onBack, setLightNav])

  // Seamless forward exit straight into the next homepage section (#philosophy)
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
    tl.to(shell, { opacity: 0, y: -32, duration: 0.32, ease: 'power2.in' }, 0)
    tl.to(
      bg,
      {
        backgroundColor: '#050505',
        opacity: 0,
        duration: 0.48,
        ease: 'power2.inOut',
        onStart: () => setLightNav(false),
      },
      0.12,
    )
  }, [reduced, onExitToNextSection, setLightNav])

  // Keyboard Escape support
  useEffect(() => {
    if (!industry) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleBack()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [industry, handleBack])

  // Scroll-driven synchronization inside the pinned editorial container
  const handleScroll = useCallback(() => {
    const el = scrollerRef.current
    if (!el || !story) return
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight)
    const p = Math.max(0, Math.min(1, el.scrollTop / maxScroll))
    setStripProgress(p)

    if (progressRef.current) {
      progressRef.current.style.transform = `scaleX(${p})`
    }

    // Activate matching chapter cleanly from progress
    const total = story.chapters.length
    const idx = Math.min(total - 1, Math.floor(p * total * 1.02))
    setActiveChapter((prev) => (prev === idx ? prev : idx))
  }, [story])

  // Seamless scroll-past release into next section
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

  const scrollToChapter = useCallback(
    (idx: number) => {
      const el = scrollerRef.current
      if (!el || !story) return
      const chapterNode = el.querySelector<HTMLElement>(`[data-chapter="${idx}"]`)
      if (!chapterNode) return
      el.scrollTo({
        top: Math.max(0, chapterNode.offsetTop - 96),
        behavior: 'smooth',
      })
    },
    [story],
  )

  if (!industry || !story) return null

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
      {/* Animated black → white seamless backdrop */}
      <div ref={bgRef} className="cb-backdrop" aria-hidden="true" />

      {/* Shared-element morphing hero image (Stage A compression → Stage C expansion) */}
      <div ref={morphCardRef} className="cb-morph-card" aria-hidden="true">
        <img
          src={industry.image}
          alt=""
          className="cb-morph-img"
        />
      </div>

      {/* Main white editorial experience */}
      <div ref={contentShellRef} className="cb-shell">
        {/* Sub-bar cleanly docked right under the 64px white fixed navbar */}
        <div className="cb-subbar">
          <button
            type="button"
            className="cb-back-btn"
            onClick={handleBack}
          >
            <span aria-hidden="true">←</span>
            <span>Back to industries</span>
          </button>

          <div className="cb-subbar-meta">
            <span>{story.eyebrow}</span>
            <span className="cb-subbar-sep" aria-hidden="true" />
            <span>
              {String(activeChapter + 1).padStart(2, '0')} / {String(totalChapters).padStart(2, '0')}
            </span>
          </div>

          <div className="cb-subbar-progress" aria-hidden="true">
            <span ref={progressRef} className="cb-subbar-progress-fill" />
          </div>
        </div>

        {/* Vertically scrollable two-column editorial storytelling container */}
        <div
          ref={scrollerRef}
          className="cb-scroller"
          onScroll={handleScroll}
          onWheel={onWheelAtBottom}
        >
          <div className="cb-layout">
            {/* ── LEFT (54%): Pinned large visual stage with horizontal strip & transitions */}
            <div className="cb-left">
              <div ref={stageSlotRef} className="cb-visual-frame" data-mode={chapter.mode}>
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

                    // Distinct per-chapter transition choreography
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

            {/* Subtle architectural vertical tick-ruler */}
            <div className="cb-ruler" aria-hidden="true" />

            {/* ── RIGHT (46%): Vertically scrolling editorial storytelling topics */}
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
                  <button
                    type="button"
                    className="cb-btn-dark"
                    onClick={handleExitNext}
                  >
                    Continue to Philosophy <span aria-hidden="true">↓</span>
                  </button>
                  <button
                    type="button"
                    className="cb-btn-light"
                    onClick={handleBack}
                  >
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
