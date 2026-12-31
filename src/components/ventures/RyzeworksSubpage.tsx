import { useLayoutEffect, useRef } from 'react'
import { getGsap } from '@/animations/gsap'
import type { AppRoute } from '@/data/aintrixData'
import { VENTURES_CONTENT } from '@/data/subpageContent'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface RyzeworksSubpageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

/**
 * `/ventures/ryzeworks` — 2-band monochrome editorial venture detail page
 * matching the approved reference with GSAP scroll-linked animations.
 */
export function RyzeworksSubpage({ onNavigate }: RyzeworksSubpageProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const ryze = VENTURES_CONTENT.items[0]

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || reducedMotion) return

    const { gsap, ScrollTrigger } = getGsap()
    const ctx = gsap.context(() => {
      // Image glides in from the LEFT edge, content glides in from the RIGHT edge
      gsap.fromTo(
        '.rz-hero-media',
        { x: -72, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
        },
      )

      gsap.fromTo(
        '.rz-hero-copy',
        { x: 72, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.08,
          delay: 0.06,
          ease: 'power3.out',
        },
      )

      // Top bar subtle rise
      gsap.fromTo(
        '.rz-hero-reveal',
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out',
        },
      )

      // Subtle scrubbed parallax zoom on the studio photograph
      gsap.fromTo(
        '.rz-hero-img',
        { scale: 1.07, yPercent: -2 },
        {
          scale: 1,
          yPercent: 4,
          ease: 'none',
          scrollTrigger: {
            trigger: '#ryze-hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        },
      )

      // Light band "Areas of focus" slide & staggered hairline row reveal
      gsap.fromTo(
        '.rz-focus-head',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#ryze-focus',
            start: 'top 86%',
            toggleActions: 'play none none reverse',
          },
        },
      )

      gsap.fromTo(
        '.rz-focus-row',
        { x: 24, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.56,
          stagger: 0.07,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '#ryze-focus',
            start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
        },
      )

      gsap.fromTo(
        '.rz-focus-cta',
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.rz-focus-cta',
            start: 'top 94%',
            toggleActions: 'play none none reverse',
          },
        },
      )

      const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
      return () => cancelAnimationFrame(raf)
    }, root)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <div ref={rootRef} className="w-full bg-[#050505] pt-16 text-white">
      {/* ── Band 1: Dark Split Hero ───────────────────────────────────────── */}
      <section
        id="ryze-hero"
        className="aintrix-container flex min-h-[calc(100svh-64px)] flex-col pt-7 pb-10 sm:pt-8 sm:pb-12"
      >
        <div className="rz-hero-reveal flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-white/14 pb-5">
          <span className="font-mono text-[10.5px] tracking-[0.22em] text-[#B8BCC4] uppercase">
            02 / Ventures // RYZE WORKS
          </span>
          <button
            type="button"
            onClick={() => onNavigate('/', 'hero')}
            className="cursor-pointer border border-white/30 px-4 py-1.5 font-mono text-[10px] tracking-[0.18em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-[#050505]"
          >
            ← Return to monument story
          </button>
        </div>

        <div className="flex flex-1 items-center py-8 lg:py-10">
          <div className="grid w-full grid-cols-1 items-center gap-10 overflow-x-clip lg:grid-cols-12 lg:gap-12">
            {/* LEFT: Monochrome creative studio photograph (enters from left) */}
            <div className="rz-hero-media group relative overflow-hidden border border-white/10 bg-[#101113] transition-colors duration-500 will-change-transform hover:border-white/40 lg:col-span-7">
              <div className="aspect-[16/9.6] w-full overflow-hidden">
                <img
                  src="/assets/venture-studio/join-venture.jpg"
                  alt="Creative team collaborating on brand architecture and visual systems at RYZE WORKS"
                  className="rz-hero-img h-full w-full object-cover object-center grayscale contrast-[1.06] transition-[filter,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.035] group-hover:contrast-[1.12]"
                />
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/12 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
              />
            </div>

          {/* RIGHT: RYZE WORKS editorial copy (enters from right) */}
          <div className="lg:col-span-5">
            <h1 className="rz-hero-copy font-display text-[clamp(2.8rem,5.2vw,4.75rem)] leading-[0.96] font-medium tracking-[-0.035em] text-white uppercase will-change-transform">
              RYZE WORKS
            </h1>
            <p className="rz-hero-copy mt-5 font-mono text-[10.5px] tracking-[0.2em] text-[#C8CCD4] uppercase will-change-transform">
              {ryze.category} · {ryze.established}
            </p>
            <p className="rz-hero-copy mt-5 max-w-[44ch] text-[15px] leading-relaxed text-[#D8DAE0] will-change-transform">
              RYZE WORKS focuses on developing creative infrastructure within the AINTRIX ecosystem. Its role is to establish creative foundations that support how enterprises communicate, position themselves and develop their identities.
            </p>
          </div>
          </div>
        </div>
      </section>

      {/* ── Band 2: Crisp Off-White Areas of Focus ────────────────────────── */}
      <section id="ryze-focus" className="w-full bg-[#F4F4F2] py-14 text-[#0A0A0A] sm:py-20">
        <div className="aintrix-container grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="rz-focus-head lg:col-span-5">
            <h2 className="font-display text-[clamp(2.2rem,3.6vw,3.15rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-[#0E0E0E]">
              Areas of focus
            </h2>
            <p className="mt-4 max-w-[38ch] text-[13.5px] leading-relaxed text-[#383B42]">
              {VENTURES_CONTENT.note}
            </p>
          </div>

          <div className="lg:col-span-7">
            <ul className="border-t border-[#0A0A0A]/25">
              {ryze.focusAreas.map((area) => (
                <li
                  key={area}
                  className="rz-focus-row group flex cursor-pointer items-center justify-between border-b border-[#0A0A0A]/25 px-2 py-3.5 text-[clamp(1.05rem,1.4vw,1.25rem)] font-medium tracking-[-0.015em] text-[#111111] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#0A0A0A] hover:bg-[#0A0A0A]/[0.04] hover:pl-4"
                >
                  <span>{area}</span>
                  <span
                    aria-hidden="true"
                    className="text-sm opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100"
                  >
                    →
                  </span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="rz-focus-cta group mt-8 inline-flex cursor-pointer items-center gap-3 bg-[#0B0B0C] px-8 py-3.5 font-mono text-[10.5px] font-medium tracking-[0.22em] text-white uppercase transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1E2025] hover:shadow-[0_14px_30px_rgba(0,0,0,0.22)]"
            >
              <span>Enquire about RYZE WORKS</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
