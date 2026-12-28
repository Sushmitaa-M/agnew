import { useLayoutEffect, useRef } from 'react'
import { getGsap } from '@/animations/gsap'
import { INDUSTRIES, type AppRoute } from '@/data/aintrixData'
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
      strokeWidth="1.5"
    >
      <path d="M4 20 20 4M5 4h15v15" />
    </svg>
  )
}

const STATEMENT = 'Ideas are the beginning. Execution builds the future.'

/**
 * Scroll-driven transition from Frontier Industries into Our Philosophy.
 *
 * All six industry cards travel continuously from the right side toward the
 * left while dynamically fanning into an overlapping 3D stack. Simultaneously,
 * the oversized philosophy statement enters from beyond the left edge and
 * travels right across the cards using `mix-blend-mode: difference` so letters
 * invert precisely along every dark-image / white-background boundary.
 */
export function PhilosophyBridgeSection({
  onNavigate,
}: {
  onNavigate: (route: AppRoute) => void
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const bgRef = useRef<HTMLDivElement>(null)
  const stackRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const rightCopyRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    const stage = stageRef.current
    const bg = bgRef.current
    const stack = stackRef.current
    const text = textRef.current
    const frame = frameRef.current
    const rightCopy = rightCopyRef.current
    if (!stage || !bg || !stack || !text || !frame || !rightCopy || reduced) return

    const { gsap, ScrollTrigger } = getGsap()
    const cards = Array.from(stack.querySelectorAll<HTMLElement>('.pb-card'))
    const media = gsap.matchMedia()

    const setLightNav = (active: boolean) => {
      const root = document.documentElement
      if (active) {
        root.dataset.fiLightNav = 'true'
        delete root.dataset.fiPinned
        delete root.dataset.fiHeaderPeek
      } else {
        delete root.dataset.fiLightNav
      }
    }

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const vw = () => window.innerWidth
      const vh = () => window.innerHeight
      const isCompact = () => window.innerWidth <= 900

      // Clean initial state: dark surface, cards trailing on the right edge
      gsap.set(bg, { backgroundColor: '#050505' })
      gsap.set(text, { x: () => -vw() * 1.15, opacity: 1 })
      gsap.set(frame, { y: () => vh() * 0.92, opacity: 0, scale: 0.92 })
      gsap.set(rightCopy, { opacity: 0, x: 48, y: 18 })

      cards.forEach((card, i) => {
        const rank = cards.length - 1 - i // 0 = front (semiconductor)
        gsap.set(card, {
          x: () => (isCompact() ? vw() * 0.25 : vw() * 0.34) + rank * 22,
          y: -rank * 8,
          z: -rank * 42,
          rotateZ: rank * 2.2,
          rotateY: -14,
          scale: 0.96 - rank * 0.035,
          opacity: i === 0 ? 0.65 : 1,
        })
      })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          pin: true,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * 4.2)}`,
          scrub: 0.72,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onEnter: () => setLightNav(true),
          onEnterBack: () => setLightNav(true),
          onLeave: () => setLightNav(false),
          onLeaveBack: () => setLightNav(false),
        },
      })

      // ── 0.00–0.18: Dark #050505 → crisp editorial white #fafaf8
      tl.to(
        bg,
        { backgroundColor: '#fafaf8', duration: 0.16, ease: 'power2.inOut' },
        0,
      )

      // ── 0.00–0.28: Cards travel from right side toward center while fanning into a stack
      cards.forEach((card, i) => {
        const rank = cards.length - 1 - i
        const stagger = rank * 0.018
        tl.to(
          card,
          {
            x: () => -rank * 16 + 32,
            y: rank * 6,
            z: -rank * 28,
            rotateZ: -rank * 3.8 + 4,
            rotateY: -6 - rank * 1.4,
            scale: 1.0 - rank * 0.025,
            opacity: 1,
            duration: 0.28,
            ease: 'power2.inOut',
          },
          stagger,
        )
      })

      // ── 0.15–0.88: SIMULTANEOUS opposing motion
      // Statement enters from beyond left edge → travels across cards → exits right edge
      tl.to(
        text,
        {
          x: () => vw() * 1.18,
          duration: 0.73,
          ease: 'none',
        },
        0.15,
      )

      // ── 0.28–0.84: While text travels RIGHT, the card stack travels continuously LEFT
      cards.forEach((card, i) => {
        const rank = cards.length - 1 - i
        const stagger = rank * 0.012
        tl.to(
          card,
          {
            x: () => (isCompact() ? -rank * 10 : -vw() * 0.22 - rank * 18),
            y: () => (isCompact() ? -vh() * 0.08 + rank * 6 : rank * 9 - 8),
            rotateZ: -rank * 4.4 + 2,
            rotateY: 6 - rank * 1.2,
            scale: () => (isCompact() ? 0.82 - rank * 0.02 : 0.94 - rank * 0.022),
            duration: 0.56,
            ease: 'sine.inOut',
          },
          0.28 + stagger,
        )
      })

      // ── 0.78–0.98: Dark Our Philosophy visual container rises from below & integrates cards
      tl.to(
        frame,
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.18,
          ease: 'power3.out',
        },
        0.78,
      )

      // Tightly integrate the moving card stack neatly inside the left visual container
      cards.forEach((card, i) => {
        const rank = cards.length - 1 - i
        tl.to(
          card,
          {
            x: () => (isCompact() ? -rank * 6 : -vw() * 0.215 - rank * 12),
            y: () => (isCompact() ? -vh() * 0.11 + rank * 4 : rank * 5),
            rotateZ: -rank * 3.1 + 1.5,
            rotateY: 0,
            scale: () => (isCompact() ? 0.72 - rank * 0.018 : 0.82 - rank * 0.02),
            duration: 0.16,
            ease: 'power3.out',
          },
          0.84,
        )
      })

      // ── 0.84–1.00: Reveal existing Our Philosophy heading & supporting content on the right
      tl.to(
        rightCopy,
        {
          opacity: 1,
          x: 0,
          y: 0,
          duration: 0.16,
          ease: 'power3.out',
        },
        0.84,
      )

      const raf = requestAnimationFrame(() => ScrollTrigger.refresh())

      return () => {
        cancelAnimationFrame(raf)
        setLightNav(false)
        tl.scrollTrigger?.kill()
        tl.kill()
      }
    })

    return () => {
      setLightNav(false)
      media.revert()
    }
  }, [reduced])

  return (
    <section
      ref={sectionRef}
      id="philosophy-transition"
      aria-label="Our philosophy transition"
      className="pb-section"
    >
      <div ref={stageRef} className="pb-stage">
        {/* Shared background layer inside the same compositing context as cards & text */}
        <div ref={bgRef} className="pb-bg" aria-hidden="true" />

        {/* Left-side visual container rising from below to integrate the stacked cards */}
        <div ref={frameRef} className="pb-left-frame" aria-hidden="true" />

        {/* Persistent moving industry card stack */}
        <div ref={stackRef} className="pb-stack" aria-hidden="true">
          {INDUSTRIES.map((item) => (
            <div key={item.slug} className="pb-card">
              <img src={item.image} alt="" className="pb-card-img" />
            </div>
          ))}
        </div>

        {/* Oversized philosophy statement with dynamic pixel-accurate contrast inversion */}
        <div ref={textRef} className="pb-marquee-text" aria-hidden="true">
          {STATEMENT}
        </div>

        {/* Right-side Our Philosophy heading & approved copy revealed as cards settle left */}
        <div ref={rightCopyRef} className="pb-right-copy">
          <p className="pb-label">02 / Our philosophy</p>
          <h2 className="pb-heading">
            Ideas are the beginning.
            <br />
            <em>Execution builds the future.</em>
          </h2>
          <p className="pb-body">
            We bring designers, engineers and operators together to turn early research
            into businesses. AINTRIX stays involved from the first prototype through
            long-term ownership.
          </p>
          <button
            type="button"
            className="pb-cta"
            onClick={() => onNavigate('/company')}
          >
            Inside AINTRIX <Arrow />
          </button>
        </div>
      </div>
    </section>
  )
}
