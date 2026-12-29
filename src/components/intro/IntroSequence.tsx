import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { getGsap } from '@/animations/gsap'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export interface IntroSequenceProps {
  /** Fired right as the horizontal aperture shutters begin parting so the hero settles smoothly behind it. */
  onRevealStart?: () => void
  /** Fired once the aperture is completely open so the overlay unmounts and scrolling unlocks. */
  onComplete: () => void
}

interface GlyphSpec {
  char: string
  viewBox: string
  widthClass: string
  path: string
}

/** Exact original geometric AINTRIX letterforms matching the header brand mark. */
const AINTRIX_GLYPHS: GlyphSpec[] = [
  { char: 'A', viewBox: '0 0 116 100', widthClass: 'w-[16.0%]', path: 'M58 2 L114 98 H94 L58 34 L22 98 H2 Z' },
  { char: 'I', viewBox: '0 0 28 100', widthClass: 'w-[4.0%]', path: 'M4 2 H24 V98 H4 Z' },
  { char: 'N', viewBox: '0 0 100 100', widthClass: 'w-[13.8%]', path: 'M4 2 H22 L78 72 V2 H96 V98 H78 L22 28 V98 H4 Z' },
  { char: 'T', viewBox: '0 0 104 100', widthClass: 'w-[14.4%]', path: 'M2 2 H102 V19 H61 V98 H43 V19 H2 Z' },
  { char: 'R', viewBox: '0 0 98 100', widthClass: 'w-[13.5%]', path: 'M4 2 H62 C82 2 94 14 94 31 C94 46 84 56 67 59 L95 98 H74 L48 61 H23 V98 H5 V44 H61 C71 44 76 39 76 31 C76 23 71 18 61 18 H4 Z' },
  { char: 'I', viewBox: '0 0 28 100', widthClass: 'w-[4.0%]', path: 'M4 2 H24 V98 H4 Z' },
  { char: 'X', viewBox: '0 0 108 100', widthClass: 'w-[14.9%]', path: 'M4 2 H26 L54 39 L82 2 H104 L65 50 L105 98 H83 L54 60 L25 98 H3 L43 50 Z' },
]

const TYPE_STEP_MS = 220

/**
 * Minimal architectural brand splash screen & shutter aperture reveal.
 *
 * Phase 1: Pure black screen — each letter of AINTRIX types in strictly one
 *   at a time (`A` → `I` → `N` → `T` → `R` → `I` → `X`) with a stepping cursor,
 *   followed by a crisp metallic sheen sweep across the completed wordmark.
 * Phase 2: Thin horizontal aperture seam lights at center; top & bottom black
 *   shutters glide apart revealing the live hero already mounted behind them.
 * Phase 3: Triggers `onRevealStart` so the hero settles (scale 1.04→1),
 *   navbar appears, and headline masks reveal smoothly with zero cut.
 * Phase 4: Unmounts completely and restores normal scroll & pointer interactions.
 */
export function IntroSequence({ onRevealStart, onComplete }: IntroSequenceProps) {
  const prefersReducedMotion = useReducedMotion()
  const uid = useId().replace(/:/g, '')
  const sheenGradId = `aintrix-splash-sheen-${uid}`
  const logoMaskId = `aintrix-splash-mask-${uid}`

  const [typedCount, setTypedCount] = useState(() => (prefersReducedMotion ? AINTRIX_GLYPHS.length : 0))
  const [cursorVisible, setCursorVisible] = useState(!prefersReducedMotion)
  const [typingDone, setTypingDone] = useState(prefersReducedMotion)

  const rootRef = useRef<HTMLDivElement>(null)
  const topShutterRef = useRef<HTMLDivElement>(null)
  const bottomShutterRef = useRef<HTMLDivElement>(null)
  const seamRef = useRef<HTMLDivElement>(null)
  const logoWrapRef = useRef<HTMLDivElement>(null)
  const sheenOverlayRef = useRef<SVGRectElement>(null)
  const sheenGroupRef = useRef<HTMLDivElement>(null)

  const revealedRef = useRef(false)
  const completedRef = useRef(false)

  const triggerReveal = useCallback(() => {
    if (revealedRef.current) return
    revealedRef.current = true
    onRevealStart?.()
  }, [onRevealStart])

  const finishIntro = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    triggerReveal()
    onComplete()
  }, [onComplete, triggerReveal])

  // Lock body scroll & ensure fail-safe dismissal
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const failsafeTimer = window.setTimeout(finishIntro, 5500)
    return () => {
      window.clearTimeout(failsafeTimer)
      document.body.style.overflow = prevOverflow
    }
  }, [finishIntro])

  // Phase 1: Strictly type each letter one-by-one (A → I → N → T → R → I → X)
  useEffect(() => {
    if (prefersReducedMotion || typingDone) return

    const timer = window.setTimeout(() => {
      setTypedCount((prev) => {
        const next = prev + 1
        if (next >= AINTRIX_GLYPHS.length) {
          setTypingDone(true)
        }
        return next
      })
    }, typedCount === 0 ? 180 : TYPE_STEP_MS)

    return () => window.clearTimeout(timer)
  }, [prefersReducedMotion, typedCount, typingDone])

  // Phase 2 & 3: Metallic sheen sweep → aperture seam → pure-black shutter opening
  useEffect(() => {
    if (!typingDone) return

    const root = rootRef.current
    const topShutter = topShutterRef.current
    const bottomShutter = bottomShutterRef.current
    const seam = seamRef.current
    const logoWrap = logoWrapRef.current
    const sheenRect = sheenOverlayRef.current
    const sheenGroup = sheenGroupRef.current

    if (!root || !topShutter || !bottomShutter || !seam || !logoWrap) {
      finishIntro()
      return
    }

    const { gsap } = getGsap()

    // Reduced motion: quick, quiet fade without shutter motion
    if (prefersReducedMotion) {
      triggerReveal()
      const ctx = gsap.context(() => {
        gsap.to(root, {
          opacity: 0,
          duration: 0.35,
          delay: 0.12,
          ease: 'power2.out',
          onComplete: finishIntro,
        })
      }, root)
      return () => ctx.revert()
    }

    const hideCursorTimer = window.setTimeout(() => setCursorVisible(false), 320)

    const ctx = gsap.context(() => {
      gsap.set(logoWrap, { opacity: 1, scale: 1 })
      gsap.set(seam, { scaleX: 0, opacity: 0 })
      gsap.set(topShutter, { yPercent: 0 })
      gsap.set(bottomShutter, { yPercent: 0 })
      if (sheenGroup) gsap.set(sheenGroup, { opacity: 0 })
      if (sheenRect) gsap.set(sheenRect, { x: -240 })

      const tl = gsap.timeline({
        defaults: { overwrite: 'auto' },
        onComplete: finishIntro,
      })

      // Subtle metallic reflection sweep across the typed wordmark
      if (sheenGroup && sheenRect) {
        tl.set(sheenGroup, { opacity: 1 }, 0.12)
        tl.to(
          sheenRect,
          {
            x: 860,
            duration: 0.58,
            ease: 'power2.inOut',
          },
          0.14,
        )
        tl.to(sheenGroup, { opacity: 0, duration: 0.16 }, 0.62)
      }

      // Thin horizontal aperture seam lights across the center
      tl.to(
        seam,
        {
          scaleX: 1,
          opacity: 0.9,
          duration: 0.32,
          ease: 'power3.inOut',
        },
        0.48,
      )

      // Smoothly fade & settle logo as the architectural shutters begin parting
      tl.to(
        logoWrap,
        {
          opacity: 0,
          scale: 0.965,
          duration: 0.5,
          ease: 'power2.inOut',
        },
        0.72,
      )

      // Trigger the live hero pullback & header/headline entrance as shutters open
      tl.call(triggerReveal, undefined, 0.76)

      // Part top & bottom pure-black shutters vertically in opposite directions
      tl.to(
        seam,
        {
          opacity: 0,
          duration: 0.22,
          ease: 'power2.out',
        },
        0.8,
      )
      tl.to(
        topShutter,
        {
          yPercent: -100,
          duration: 0.92,
          ease: 'power4.inOut',
        },
        0.78,
      )
      tl.to(
        bottomShutter,
        {
          yPercent: 100,
          duration: 0.92,
          ease: 'power4.inOut',
        },
        0.78,
      )
    }, root)

    return () => {
      window.clearTimeout(hideCursorTimer)
      ctx.revert()
    }
  }, [finishIntro, prefersReducedMotion, triggerReveal, typingDone])

  return (
    <div
      ref={rootRef}
      role="presentation"
      aria-hidden="true"
      className="fixed inset-0 z-50 overflow-hidden bg-transparent pointer-events-auto"
    >
      {/* Upper pure-black architectural shutter */}
      <div
        ref={topShutterRef}
        className="absolute inset-x-0 top-0 h-[50.15%] bg-[#000000] will-change-transform"
      />

      {/* Lower pure-black architectural shutter */}
      <div
        ref={bottomShutterRef}
        className="absolute inset-x-0 bottom-0 h-[50.15%] bg-[#000000] will-change-transform"
      />

      {/* Razor-thin horizontal opening seam before shutters part */}
      <div
        ref={seamRef}
        className="pointer-events-none absolute top-1/2 left-0 right-0 z-10 h-px -translate-y-1/2 origin-center will-change-transform"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.65) 50%, rgba(255,255,255,0) 100%)',
        }}
      />

      {/* Centered original white AINTRIX wordmark — each letter typed separately */}
      <div
        ref={logoWrapRef}
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-8 will-change-transform"
      >
        <div className="relative flex w-[min(68vw,460px)] items-center justify-start">
          <div className="flex w-full items-center gap-[3.1%]">
            {AINTRIX_GLYPHS.slice(0, typedCount).map((glyph, i) => (
              <span
                key={`${glyph.char}-${i}`}
                className={`block shrink-0 ${glyph.widthClass}`}
              >
                <svg
                  viewBox={glyph.viewBox}
                  className="block h-auto w-full overflow-visible"
                  aria-hidden="true"
                >
                  <path fill="#eceef1" d={glyph.path} />
                </svg>
              </span>
            ))}

            {/* Crisp vertical typing cursor advancing after each typed letter */}
            {cursorVisible && (
              <span
                aria-hidden="true"
                className="inline-block h-[clamp(1.75rem,4.6vw,3.8rem)] w-[2px] shrink-0 bg-white animate-pulse"
              />
            )}
          </div>

          {/* Subtle metallic sheen overlay swept across the full wordmark after typing */}
          <div
            ref={sheenGroupRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0"
          >
            <svg
              viewBox="0 0 720 100"
              className="block h-full w-full overflow-visible"
              preserveAspectRatio="none"
            >
              <defs>
                <mask id={logoMaskId}>
                  <path
                    fill="#ffffff"
                    d="M58 2 L114 98 H94 L58 34 L22 98 H2 Z M144 2 H164 V98 H144 Z M194 2 H212 L268 72 V2 H286 V98 H268 L212 28 V98 H194 Z M316 2 H416 V19 H375 V98 H357 V19 H316 Z M446 2 H504 C524 2 536 14 536 31 C536 46 526 56 509 59 L537 98 H516 L490 61 H465 V98 H447 V44 H503 C513 44 518 39 518 31 C518 23 513 18 503 18 H446 Z M566 2 H586 V98 H566 Z M616 2 H638 L666 39 L694 2 H716 L677 50 L717 98 H695 L666 60 L637 98 H615 L655 50 Z"
                  />
                </mask>
                <linearGradient id={sheenGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <g mask={`url(#${logoMaskId})`}>
                <rect
                  ref={sheenOverlayRef}
                  x="-240"
                  y="-10"
                  width="220"
                  height="120"
                  transform="skewX(-22)"
                  fill={`url(#${sheenGradId})`}
                />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
