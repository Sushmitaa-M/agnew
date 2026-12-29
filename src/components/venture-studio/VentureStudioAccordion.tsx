import { useLayoutEffect, useRef, useState } from 'react'
import { getGsap } from '@/animations/gsap'
import { VENTURE_PATHWAYS, type AppRoute } from '@/data/aintrixData'
import { useReducedMotion } from '@/hooks/useReducedMotion'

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
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

function DiagonalArrow() {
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

const PANEL_IMAGES: Record<string, { src: string; alt: string; pos: string }> = {
  'submit-innovation': {
    src: '/assets/venture-studio/submit-innovation.jpg',
    alt: 'Conceptual monochrome photograph of a hand sketching an innovation concept in a research notebook',
    pos: '50% 45%',
  },
  'join-venture': {
    src: '/assets/venture-studio/join-venture.jpg',
    alt: 'Conceptual monochrome photograph of a multidisciplinary team collaborating in a modern studio',
    pos: '50% 30%',
  },
  'build-venture': {
    src: '/assets/venture-studio/build-venture.jpg',
    alt: 'Conceptual monochrome photograph of an engineer developing a precision hardware prototype',
    pos: '50% 40%',
  },
  'lead-venture': {
    src: '/assets/venture-studio/lead-venture.jpg',
    alt: 'Conceptual monochrome photograph of a confident business leader during a strategy discussion',
    pos: '50% 25%',
  },
}

/**
 * 04 / Venture Studio — Build with AINTRIX.
 * Asymmetric luxury editorial layout (30% left narrative / 70% right interactive
 * horizontal photographic accordion on desktop, vertical accordion on mobile).
 */
export function VentureStudioAccordion({
  onNavigate,
}: {
  onNavigate: (route: AppRoute) => void
}) {
  const [activeIndex, setActiveIndex] = useState(0)
  const sectionRef = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section || reduced) return

    const { gsap, ScrollTrigger } = getGsap()
    const media = gsap.matchMedia()

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const lines = section.querySelectorAll<HTMLElement>('.vs-mask-inner')
      const panels = section.querySelectorAll<HTMLElement>('.vs-panel')
      const meta = section.querySelectorAll<HTMLElement>('.vs-meta-reveal')

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          end: 'top 22%',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      })

      // Line-by-line masked heading entrance on the left
      tl.fromTo(
        lines,
        { yPercent: 112 },
        { yPercent: 0, duration: 0.55, stagger: 0.12, ease: 'power3.out' },
        0,
      )

      // Sequential unfolding of the four adjoining panels from right to left
      tl.fromTo(
        panels,
        { x: 56, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.68, stagger: { each: 0.11, from: 'end' }, ease: 'power3.out' },
        0.08,
      )

      // Supporting description & Explore the studio button settle cleanly
      tl.fromTo(
        meta,
        { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: 'power3.out' },
        0.34,
      )

      const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
      return () => {
        cancelAnimationFrame(raf)
        tl.scrollTrigger?.kill()
        tl.kill()
      }
    })

    return () => media.revert()
  }, [reduced])

  return (
    <section
      id="venture-studio"
      ref={sectionRef}
      aria-labelledby="venture-studio-heading"
      className="vs-section"
    >
      <div className="aintrix-container vs-grid">
        {/* ── LEFT (30%): Stationary heading, description & CTA */}
        <div className="vs-left">
          <p className="ax-label vs-meta-reveal">04 / Venture studio</p>
          <h2 id="venture-studio-heading" className="vs-heading">
            <span className="vs-mask">
              <span className="vs-mask-inner">Build with</span>
            </span>
            <span className="vs-mask">
              <span className="vs-mask-inner">AINTRIX.</span>
            </span>
          </h2>
          <p className="vs-desc vs-meta-reveal">
            The AINTRIX Venture Studio brings together innovators, founders and experienced
            operators to explore opportunities and develop new enterprises.
          </p>
          <button
            type="button"
            className="vs-explore-link vs-meta-reveal"
            onClick={() => onNavigate('/venture-studio')}
          >
            <span>Explore the studio</span>
            <DiagonalArrow />
          </button>
        </div>

        {/* ── RIGHT (70%): Four adjoining interactive monochrome photographic panels */}
        <div
          className="vs-accordion"
          role="group"
          aria-label="Venture studio pathways"
        >
          {VENTURE_PATHWAYS.map((path, i) => {
            const isActive = i === activeIndex
            const img = PANEL_IMAGES[path.slug] ?? PANEL_IMAGES['submit-innovation']
            return (
              <button
                key={path.slug}
                type="button"
                className="vs-panel"
                data-active={isActive || undefined}
                aria-expanded={isActive}
                onMouseEnter={() => setActiveIndex(i)}
                onFocus={() => setActiveIndex(i)}
                onClick={() => {
                  if (window.innerWidth <= 900 && !isActive) {
                    setActiveIndex(i)
                  } else {
                    onNavigate(path.route)
                  }
                }}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  style={{ objectPosition: img.pos }}
                  className="vs-panel-img"
                />
                <div className="vs-panel-scrim" aria-hidden="true" />
                <div className="vs-panel-content">
                  <span className="vs-panel-num">{path.number}</span>
                  <div className="vs-panel-footer">
                    <span className="vs-panel-title-mask">
                      <span className="vs-panel-title">
                        {path.shortLabel.toLowerCase()}
                      </span>
                    </span>
                    <span className="vs-panel-arrow" aria-hidden="true">
                      <Arrow />
                    </span>
                  </div>
                  <span className="vs-panel-rule" aria-hidden="true" />
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
