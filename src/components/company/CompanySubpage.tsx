import { useLayoutEffect, useRef, useState } from 'react'
import { getGsap } from '@/animations/gsap'
import type { AppRoute } from '@/data/aintrixData'
import { COMPANY_CONTENT } from '@/data/subpageContent'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface CompanySubpageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

/**
 * `/company` — 4-band Swiss architectural layout matching the approved reference:
 *   1. Black hero ("Building the structures behind what comes next.") + About AINTRIX split
 *   2. Dark Philosophy band ("Ideas are the beginning. Execution builds the future.")
 *   3. Crisp light 5-column Operating Principles band separated by vertical rules
 *   4. Interactive black Our Ecosystem tab strip + "MEET THE TEAM →" CTA
 */
export function CompanySubpage({ onNavigate }: CompanySubpageProps) {
  const [activeEcosystem, setActiveEcosystem] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  const activeEntity = COMPANY_CONTENT.ecosystem[activeEcosystem] ?? COMPANY_CONTENT.ecosystem[0]

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || reducedMotion) return

    const { gsap, ScrollTrigger } = getGsap()
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.co-hero-reveal',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          stagger: 0.08,
          ease: 'power3.out',
        },
      )

      // Subtle scroll-scrubbed parallax drift on the Hero statement as you scroll down
      gsap.to('.co-hero-parallax', {
        y: -38,
        opacity: 0.55,
        ease: 'none',
        scrollTrigger: {
          trigger: '#company-hero',
          start: 'top 64px',
          end: 'bottom 20%',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      })

      // Philosophy band slides smoothly in from left → right
      gsap.fromTo(
        '#company-philosophy',
        { xPercent: -100 },
        {
          xPercent: 0,
          duration: 0.95,
          delay: 0.16,
          ease: 'power3.out',
        },
      )

      gsap.fromTo(
        '.co-phil-reveal',
        { x: -20, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.72,
          delay: 0.34,
          stagger: 0.1,
          ease: 'power3.out',
        },
      )

      // Finish the right → left slide COMPLETELY before `#company-top-stage` pins
      gsap.fromTo(
        '#company-principles',
        { xPercent: 100 },
        {
          xPercent: 0,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '#company-principles-wrap',
            start: 'top 98%',
            end: 'bottom bottom',
            scrub: 0.4,
            invalidateOnRefresh: true,
          },
        },
      )

      gsap.fromTo(
        '.co-principle',
        { x: 24, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.05,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '#company-principles-wrap',
            start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        },
      )

      // Pin the top stack once Principles hits the bottom edge (100% settled at xPercent: 0),
      // hold a calm reading pause while Ecosystem waits 38svh below the fold, then let
      // Our Ecosystem rise smoothly up over the completed Principles section.
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px)', () => {
        ScrollTrigger.create({
          trigger: '#company-top-stage',
          start: 'bottom bottom',
          end: () => `+=${Math.round(window.innerHeight * 1.35)}`,
          pin: true,
          pinSpacing: false,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        })

        gsap.fromTo(
          '#company-top-stage',
          { scale: 1, opacity: 1 },
          {
            scale: 0.96,
            opacity: 0.42,
            ease: 'none',
            scrollTrigger: {
              trigger: '#company-ecosystem',
              start: 'top 95%',
              end: 'top 20%',
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          },
        )
      })

      // Our Ecosystem header, tabs, brief & focus list reveal cleanly on scroll
      gsap.fromTo(
        '.co-eco-reveal',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#company-ecosystem',
            start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        },
      )

      gsap.fromTo(
        '.co-eco-focus-item',
        { x: 18, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.05,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '#company-ecosystem',
            start: 'top 76%',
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
      <div id="company-top-stage" className="relative z-[1] origin-bottom bg-[#050505] will-change-transform">
      {/* ── Above-the-fold stack: Hero + Philosophy ending flush at bottom ── */}
      <div className="flex flex-col lg:h-[calc(100svh-64px)]">
        {/* ── Band 1: Hero & About AINTRIX Split ──────────────────────────── */}
        <section
          id="company-hero"
          className="aintrix-container flex flex-1 flex-col justify-center py-6 sm:py-8"
        >
          <div className="co-hero-parallax will-change-transform">
            <p className="co-hero-reveal font-mono text-[10.5px] tracking-[0.22em] text-[#B8BCC4] uppercase">
              {COMPANY_CONTENT.eyebrow}
            </p>

            <h1 className="co-hero-reveal mt-4 max-w-5xl font-display text-[clamp(2.3rem,4.7vw,4.35rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-white">
              Building the structures
              <br />
              behind what comes next.
            </h1>

            <div className="co-hero-reveal mt-6 grid grid-cols-1 items-start gap-6 lg:mt-8 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-6">
                <p className="font-mono text-[10.5px] tracking-[0.2em] text-[#B8BCC4] uppercase">
                  {COMPANY_CONTENT.title}
                </p>
              </div>
              <div className="space-y-2.5 text-[14px] leading-relaxed text-[#D4D6DC] lg:col-span-6 lg:border-l lg:border-white/18 lg:pl-8">
                {COMPANY_CONTENT.paragraphs.map((text) => (
                  <p key={text} className="max-w-[54ch]">
                    {text}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Band 2: Our Philosophy (slides left → right, base flush at fold) ── */}
        <div className="w-full shrink-0 overflow-x-clip bg-[#050505]">
          <section
            id="company-philosophy"
            className="w-full border-t border-white/12 bg-[#0A0B0D] py-8 will-change-transform sm:py-10"
          >
            <div className="aintrix-container grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
              <div className="co-phil-reveal lg:col-span-6">
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#9A9FA8] uppercase">
                  {COMPANY_CONTENT.philosophy.label}
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.6rem,2.65vw,2.35rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-white">
                  Ideas are the beginning.
                  <br />
                  Execution builds the future.
                </h2>
              </div>

              <div className="co-phil-reveal lg:col-span-6 lg:border-l lg:border-white/18 lg:pl-8">
                <p className="max-w-[54ch] text-[13.5px] leading-relaxed text-[#C9CDD4]">
                  {COMPANY_CONTENT.philosophy.body}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ── Band 3: Light 5-Column Operating Principles (slides right → left) ── */}
      <div id="company-principles-wrap" className="w-full overflow-x-clip bg-[#050505]">
        <section
          id="company-principles"
          className="w-full bg-[#E6E6E4] py-10 text-[#0A0A0A] will-change-transform sm:py-12"
        >
          <div className="aintrix-container">
            <p className="font-mono text-[10px] font-semibold tracking-[0.22em] text-[#2A2D33] uppercase">
              Our operating principles
            </p>

            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-0">
              {COMPANY_CONTENT.principles.map((item, idx) => (
                <div
                  key={item.title}
                  className={`co-principle group relative cursor-default rounded-[2px] px-3 py-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:bg-[#DADAD6]/70 ${
                    idx > 0 ? 'lg:border-l lg:border-[#0A0A0A]/22 lg:pl-5' : ''
                  } ${idx < COMPANY_CONTENT.principles.length - 1 ? 'lg:pr-5' : ''}`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 right-0 left-0 h-[2px] origin-left scale-x-0 bg-[#0A0A0A] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                  />
                  <h3 className="font-display text-[20px] font-semibold tracking-[-0.025em] text-[#0A0A0A] transition-transform duration-300 group-hover:translate-x-0.5">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[12px] leading-relaxed text-[#2D3036] transition-colors duration-300 group-hover:text-[#0A0A0A]">
                    {item.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
      </div>

      {/* ── Band 4: Rising Interactive Our Ecosystem Strip ────────────────── */}
      <section
        id="company-ecosystem"
        className="relative z-10 w-full bg-[#050505] py-14 shadow-[0_-28px_80px_rgba(0,0,0,0.58)] sm:py-16 lg:mt-[38svh]"
      >
        <div className="aintrix-container">
          <div className="co-eco-reveal grid grid-cols-1 items-end gap-8 border-b border-white/15 pb-0 lg:grid-cols-12">
            <div className="pb-5 lg:col-span-4">
              <h2 className="font-display text-[clamp(1.85rem,2.8vw,2.45rem)] leading-none font-semibold tracking-[-0.03em] text-white">
                Our ecosystem
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-4 lg:col-span-8" role="tablist" aria-label="AINTRIX Ecosystem">
              {COMPANY_CONTENT.ecosystem.map((entity, idx) => {
                const isActive = idx === activeEcosystem
                return (
                  <button
                    key={entity.name}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveEcosystem(idx)}
                    className={`group cursor-pointer border-b-[3px] pb-4 text-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 ${
                      isActive
                        ? 'border-white text-white'
                        : 'border-transparent text-[#8F949E] hover:border-white/35 hover:text-white'
                    }`}
                  >
                    <span className="block font-display text-[clamp(1.05rem,1.8vw,1.6rem)] font-semibold tracking-[-0.02em]">
                      {entity.name}
                    </span>
                    <span className="mt-1 block font-mono text-[9.5px] tracking-[0.16em] uppercase opacity-80">
                      {entity.role}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div
            key={activeEntity.name}
            className="grid grid-cols-1 gap-10 border-b border-white/15 py-9 lg:grid-cols-12 lg:gap-12"
          >
            {/* Detailed approved brief */}
            <div className="lg:col-span-7">
              <p className="font-mono text-[10.5px] font-medium tracking-[0.18em] text-[#B8BCC4] uppercase">
                {activeEntity.subtitle}
              </p>
              <div className="mt-4 space-y-3.5 text-[14.5px] leading-relaxed text-[#D8DAE0]">
                {activeEntity.brief.map((paragraph) => (
                  <p key={paragraph} className="max-w-[62ch]">
                    {paragraph}
                  </p>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onNavigate(activeEntity.route)}
                className="mt-7 shrink-0 cursor-pointer bg-white px-5 py-2.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#050505] uppercase transition-colors hover:bg-[#E6E6E4]"
              >
                {activeEntity.cta} →
              </button>
            </div>

            {/* Core Focus list */}
            <div className="lg:col-span-5 lg:border-l lg:border-white/15 lg:pl-10">
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#9A9FA8] uppercase">
                {activeEntity.focusLabel}
              </p>
              <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {activeEntity.focusAreas.map((area) => (
                  <li
                    key={area}
                    className="co-eco-focus-item group flex cursor-default items-center gap-3 border-b border-white/10 px-2 pb-2 pt-1 text-[13.5px] text-[#E6E8EC] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-1.5 hover:border-white/45 hover:bg-white/[0.04] hover:text-white"
                  >
                    <span
                      aria-hidden="true"
                      className="text-white/40 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white"
                    >
                      —
                    </span>
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
