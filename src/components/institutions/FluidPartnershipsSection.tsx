import { useId, useLayoutEffect, useRef } from 'react'
import { getGsap } from '@/animations/gsap'
import type { AppRoute } from '@/data/aintrixData'
import { useReducedMotion } from '@/hooks/useReducedMotion'

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <path d="M4 20 20 4M5 4h15v15" />
    </svg>
  )
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smooth = (v: number) => {
  const t = clamp01(v)
  return t * t * (3 - 2 * t)
}

/**
 * Generates an asymmetrical, multi-harmonic organic liquid wave boundary
 * rising from the bottom (p = 0) to cleanly above the top edge (p = 1).
 * Uses non-harmonic frequencies so crests and ripples never look repetitive.
 */
function buildFluidPath(
  p: number,
  time: number,
  hoverX: number,
  hoverStrength: number,
): string {
  const segments = 44
  const envelope = Math.sin(clamp01(p) * Math.PI)
  // High-drama organic amplitude that tapers flat once the wave clears the top edge
  const amp = 0.02 + 0.21 * envelope
  const baseY = 1.2 - clamp01(p) * 1.48
  const scrollPhase = p * 6.4

  const pts: Array<[number, number]> = []
  for (let i = 0; i <= segments; i++) {
    const u = i / segments
    const x = u
    // Asymmetrical flowing surge + live subtle ripple oscillation
    const bias =
      Math.sin(u * Math.PI * 1.3 - 0.4 + scrollPhase * 0.25) * 0.56 +
      Math.cos(u * Math.PI * 0.8 + 0.3) * 0.24
    const wave =
      Math.sin(u * Math.PI * 2.25 + scrollPhase * 1.15 + time * 1.35) * 0.52 +
      Math.sin(u * Math.PI * 4.9 - scrollPhase * 0.9 - time * 1.05 + 1.4) * 0.34 +
      Math.sin(u * Math.PI * 9.4 + scrollPhase * 1.7 + time * 1.9 + 0.6) * 0.2 +
      Math.sin(u * Math.PI * 14.5 - time * 2.3) * 0.08 +
      bias

    // Interactive hover liquid crest rising smoothly under cursor X
    const dist = u - hoverX
    const gaussian = Math.exp(-dist * dist * 24)
    const hoverRipple =
      gaussian * (0.14 + 0.04 * Math.sin(dist * 28 - time * 5.2)) * hoverStrength

    const y = baseY - wave * amp - hoverRipple
    pts.push([x, y])
  }

  let d = `M ${pts[0][0].toFixed(4)} ${pts[0][1].toFixed(4)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(pts.length - 1, i + 2)]
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C ${c1x.toFixed(4)} ${c1y.toFixed(4)}, ${c2x.toFixed(4)} ${c2y.toFixed(4)}, ${p2[0].toFixed(4)} ${p2[1].toFixed(4)}`
  }

  return `${d} L 1 1.35 L 0 1.35 Z`
}

/**
 * 05 / Institutional Partnerships — scroll-driven organic fluid boundary reveal.
 * The liquid mask rises smoothly from the bottom of the viewport, revealing the
 * full architectural image while keeping the image itself crisp and undistorted.
 */
export function FluidPartnershipsSection({
  onNavigate,
}: {
  onNavigate: (route: AppRoute) => void
}) {
  const uid = useId().replace(/:/g, '')
  const clipId = `fp-fluid-${uid}`
  const sectionRef = useRef<HTMLElement>(null)
  const clipPathRef = useRef<SVGPathElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const labelLineRef = useRef<HTMLSpanElement>(null)
  const labelTextRef = useRef<HTMLSpanElement>(null)
  const headingLine1Ref = useRef<HTMLSpanElement>(null)
  const headingLine2Ref = useRef<HTMLSpanElement>(null)
  const descRef = useRef<HTMLParagraphElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const btnLineRef = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    const section = sectionRef.current
    const clipNode = clipPathRef.current
    const img = imgRef.current
    if (!section || !clipNode || !img) return

    if (reduced) {
      clipNode.setAttribute('d', 'M 0 0 L 1 0 L 1 1 L 0 1 Z')
      return
    }

    const { gsap, ScrollTrigger } = getGsap()
    const state = { p: 0 }
    let t = 0
    let active = false
    const ptrTarget = { x: 0.5, y: 0.5, strength: 0 }
    const ptrSmooth = { x: 0.5, y: 0.5, strength: 0 }

    function paint() {
      const p = clamp01(state.p)
      const fluidP = smooth(p / 0.86)
      clipNode!.setAttribute(
        'd',
        buildFluidPath(fluidP, t, ptrSmooth.x, ptrSmooth.strength),
      )

      // Crisp architectural image motion + gentle hover parallax
      const easeP = smooth(p)
      const scale = 1.18 - 0.18 * easeP + ptrSmooth.strength * 0.025
      const yPct = 12 - 12 * easeP + (ptrSmooth.y - 0.5) * -2.2 * ptrSmooth.strength
      const xPct = (ptrSmooth.x - 0.5) * -2.2 * ptrSmooth.strength
      img!.style.transform = `translate3d(${xPct.toFixed(2)}%, ${yPct.toFixed(2)}%, 0) scale(${scale.toFixed(4)})`

      // 0.32–0.58: Label line extends + masked text slides in
      const lbl = smooth((p - 0.32) / 0.24)
      if (labelLineRef.current) {
        labelLineRef.current.style.transform = `scaleX(${lbl})`
      }
      if (labelTextRef.current) {
        labelTextRef.current.style.transform = `translate3d(0, ${(1 - lbl) * 115}%, 0)`
        labelTextRef.current.style.opacity = String(lbl)
      }

      // 0.40–0.74: Heading emerges line-by-line with subtle 3D perspective lift
      const h1 = smooth((p - 0.40) / 0.24)
      const h2 = smooth((p - 0.48) / 0.24)
      if (headingLine1Ref.current) {
        headingLine1Ref.current.style.transform = `perspective(700px) translate3d(0, ${(1 - h1) * 115}%, 0) rotateX(${(1 - h1) * 30}deg)`
      }
      if (headingLine2Ref.current) {
        headingLine2Ref.current.style.transform = `perspective(700px) translate3d(0, ${(1 - h2) * 115}%, 0) rotateX(${(1 - h2) * 30}deg)`
      }

      // 0.56–0.82: Description rises cleanly
      const d = smooth((p - 0.56) / 0.24)
      if (descRef.current) {
        descRef.current.style.transform = `translate3d(0, ${(1 - d) * 36}px, 0)`
        descRef.current.style.opacity = String(d)
      }

      // 0.70–0.98: Button reveals last with extending underline
      const b = smooth((p - 0.70) / 0.24)
      if (btnRef.current) {
        btnRef.current.style.opacity = String(b)
        btnRef.current.style.transform = `translate3d(0, ${(1 - b) * 22}px, 0)`
      }
      if (btnLineRef.current) {
        btnLineRef.current.style.transform = `scaleX(${b})`
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      ptrTarget.x = clamp01((e.clientX - rect.left) / rect.width)
      ptrTarget.y = clamp01((e.clientY - rect.top) / rect.height)
      ptrTarget.strength = 1
    }
    const onPointerLeave = () => {
      ptrTarget.strength = 0
    }
    section.addEventListener('pointermove', onPointerMove, { passive: true })
    section.addEventListener('pointerleave', onPointerLeave)

    // Smooth live liquid ripple + pointer damping whenever section is visible
    const tick = (_time: number, delta: number) => {
      const dt = Math.min(0.05, delta / 1000)
      ptrSmooth.x += (ptrTarget.x - ptrSmooth.x) * 0.1
      ptrSmooth.y += (ptrTarget.y - ptrSmooth.y) * 0.1
      ptrSmooth.strength += (ptrTarget.strength - ptrSmooth.strength) * 0.08

      const needsHover = ptrSmooth.strength > 0.005 || ptrTarget.strength > 0.005
      if (!active && !needsHover) return
      if (state.p > 0.005 && state.p < 0.96) {
        t += dt
      }
      if (active || needsHover) paint()
    }
    gsap.ticker.add(tick)

    const tween = gsap.to(state, {
      p: 1,
      ease: 'none',
      onUpdate: paint,
      scrollTrigger: {
        trigger: section,
        start: 'top 98%',
        end: 'top 2%',
        scrub: 0.72,
        invalidateOnRefresh: true,
        onEnter: () => { active = true },
        onEnterBack: () => { active = true },
        onLeave: () => { active = false },
        onLeaveBack: () => { active = false },
        onRefresh: paint,
      },
    })

    paint()
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh())

    return () => {
      cancelAnimationFrame(raf)
      section.removeEventListener('pointermove', onPointerMove)
      section.removeEventListener('pointerleave', onPointerLeave)
      gsap.ticker.remove(tick)
      tween.scrollTrigger?.kill()
      tween.kill()
    }
  }, [reduced])

  return (
    <section
      id="institutions"
      ref={sectionRef}
      aria-labelledby="institutions-heading"
      className="fp-section"
    >
      {/* Hidden SVG clipPath definition using objectBoundingBox coordinates */}
      <svg className="fp-svg-defs" aria-hidden="true" width="0" height="0">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path ref={clipPathRef} d="M 0 1 L 1 1 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Clipped fluidly emerging architectural visual & content */}
      <div
        className="fp-clip-layer"
        style={reduced ? undefined : { clipPath: `url(#${clipId})` }}
      >
        <img
          ref={imgRef}
          src="/assets/institutions-arch.jpg"
          alt="Monochrome architectural interior representing institutional partnerships"
          loading="lazy"
          className="fp-bg-img"
        />
        <div className="fp-scrim" aria-hidden="true" />
        <div className="fp-bottom-fade" aria-hidden="true" />

        <div className="aintrix-container fp-content">
          <p className="fp-label">
            <span ref={labelLineRef} className="fp-label-line" aria-hidden="true" />
            <span className="fp-mask">
              <span ref={labelTextRef} className="fp-mask-inner">
                05 / Institutional partnerships
              </span>
            </span>
          </p>

          <h2 id="institutions-heading" className="fp-heading">
            <span className="fp-mask">
              <span ref={headingLine1Ref} className="fp-mask-inner">
                Research into
              </span>
            </span>
            <span className="fp-mask">
              <span ref={headingLine2Ref} className="fp-mask-inner">
                practice.
              </span>
            </span>
          </h2>

          <p ref={descRef} className="fp-desc">
            AINTRIX seeks to collaborate with colleges, universities, students, faculty and
            institutional partners to explore research opportunities, develop pilot initiatives
            and connect knowledge with practical enterprise development.
          </p>

          <button
            ref={btnRef}
            type="button"
            className="fp-cta"
            onClick={() => onNavigate('/partners')}
          >
            <span className="fp-cta-label">Partner with us</span>
            <Arrow />
            <span ref={btnLineRef} className="fp-cta-line" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  )
}
