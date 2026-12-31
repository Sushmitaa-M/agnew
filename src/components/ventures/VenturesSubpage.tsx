import { useLayoutEffect, useRef } from 'react'
import { getGsap } from '@/animations/gsap'
import type { AppRoute } from '@/data/aintrixData'
import { VENTURES_CONTENT } from '@/data/subpageContent'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface VenturesSubpageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

/**
 * `/ventures` — Compact monochrome architectural showcase aligned to the page
 * container. Features masked line-by-line hero entrance, center-outward
 * horizontal clip-path image reveals, staggered content scroll reveals,
 * and understated hover interactions.
 */
export function VenturesSubpage({ onNavigate }: VenturesSubpageProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  const ryze = VENTURES_CONTENT.items[0]
  const shadows = VENTURES_CONTENT.items[1]

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || reducedMotion) return

    const { gsap, ScrollTrigger } = getGsap()
    const ctx = gsap.context(() => {
      // 1. Hero entrance timeline (0.8–1.15s, smooth non-bouncing easing)
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      tl.from('.vt-eyebrow', {
        opacity: 0,
        y: 8,
        duration: 0.45,
      })
        .from(
          '.vt-line-inner',
          {
            yPercent: 112,
            duration: 0.85,
            stagger: 0.1,
            ease: 'expo.out',
          },
          '-=0.25',
        )
        .from(
          '.vt-divider',
          {
            scaleY: 0,
            transformOrigin: 'top center',
            duration: 0.75,
            ease: 'power3.inOut',
          },
          '-=0.72',
        )
        .from(
          '.vt-intro',
          {
            opacity: 0,
            x: 15,
            duration: 0.75,
            ease: 'power3.out',
          },
          '-=0.65',
        )
        // Center-outward horizontal clip-path reveals: two ventures emerging from one core
        .from(
          '.vt-img-left',
          {
            clipPath: 'inset(0% 0% 0% 100%)',
            duration: 1.05,
            ease: 'power3.inOut',
          },
          '-=0.62',
        )
        .from(
          '.vt-img-right',
          {
            clipPath: 'inset(0% 100% 0% 0%)',
            duration: 1.05,
            ease: 'power3.inOut',
          },
          '<',
        )

      // 2. Staggered content scroll reveals (using gsap.from so no-JS stays visible)
      gsap.utils.toArray<HTMLElement>('.vt-card').forEach((card) => {
        const items = card.querySelectorAll<HTMLElement>('.vt-stagger')
        if (!items.length) return
        gsap.from(items, {
          y: 18,
          opacity: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 92%',
            once: true,
          },
        })
      })

      const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
      return () => cancelAnimationFrame(raf)
    }, root)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <div ref={rootRef} className="w-full overflow-x-clip bg-[#050505] pt-16 text-white">
      {/* ── Band 1: Compact Breadcrumb & Hero Section ─────────────────────── */}
      <section className="aintrix-container pt-2.5 pb-3.5 sm:pt-3 sm:pb-4">
        <div className="vt-eyebrow flex flex-wrap items-center justify-between gap-3 border-b border-white/14 pb-2">
          <span className="font-mono text-[10px] tracking-[0.22em] text-[#B8BCC4] uppercase">
            {VENTURES_CONTENT.eyebrow}
          </span>
          <button
            type="button"
            onClick={() => onNavigate('/', 'hero')}
            className="cursor-pointer border border-white/30 px-3 py-0.5 font-mono text-[9.5px] tracking-[0.18em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-[#050505]"
          >
            ← Return to monument story
          </button>
        </div>

        <div className="mt-3 grid grid-cols-1 items-center gap-3 sm:mt-3.5 lg:grid-cols-12 lg:gap-0">
          <div className="lg:col-span-6 lg:pr-8">
            <p className="vt-eyebrow font-mono text-[9.5px] tracking-[0.22em] text-[#B8BCC4] uppercase">
              {VENTURES_CONTENT.title}
            </p>
            <h1 className="mt-1 font-display text-[clamp(1.75rem,3vw,2.7rem)] leading-[0.98] font-semibold tracking-[-0.036em] text-white">
              <span className="block overflow-hidden">
                <span className="vt-line-inner block">Distinct capabilities.</span>
              </span>
              <span className="block overflow-hidden">
                <span className="vt-line-inner block">Shared direction.</span>
              </span>
            </h1>
          </div>

          <div className="relative flex items-center lg:col-span-6 lg:py-1 lg:pl-8">
            <span
              aria-hidden="true"
              className="vt-divider absolute top-0 bottom-0 left-0 hidden w-px bg-white/22 lg:block"
            />
            <p className="vt-intro max-w-[46ch] text-[12.5px] leading-relaxed text-[#D0D3DA] lg:text-[13.5px]">
              {VENTURES_CONTENT.intro}
            </p>
          </div>
        </div>
      </section>

      {/* ── Band 2: Container-Aligned Two-Column Venture Grid ──────────────── */}
      <section className="aintrix-container pb-5">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Left Column — RYZE WORKS (Light Surface) */}
          <article className="vt-card flex flex-col bg-[#E5E5E2] text-[#0A0A0A]">
            <button
              type="button"
              onClick={() => onNavigate(ryze.route)}
              aria-label="Open RYZE WORKS venture page"
              className="vt-img-left group/img relative block h-[145px] w-full cursor-pointer overflow-hidden bg-[#D4D4D0] text-left sm:h-[155px] lg:h-[152px] xl:h-[180px]"
            >
              <img
                src="/assets/ventures/ryze-desk.jpg"
                alt="Minimalist monochrome creative studio desk representing RYZE WORKS"
                className="h-full w-full object-cover object-center grayscale transition-[transform,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/img:scale-[1.035] group-hover/img:brightness-110"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 bottom-3 flex h-7 w-7 items-center justify-center bg-[#050505]/80 font-mono text-[11px] text-white opacity-0 transition-all duration-300 group-hover/img:translate-x-0.5 group-hover/img:-translate-y-0.5 group-hover/img:opacity-100"
              >
                ↗
              </span>
            </button>

            <div className="flex flex-1 flex-col p-4 sm:px-6 sm:py-4">
              <div className="vt-stagger">
                <h2 className="font-display text-[clamp(1.35rem,1.75vw,1.7rem)] leading-tight font-semibold tracking-[-0.03em] text-[#050505]">
                  RYZE WORKS
                </h2>
                <div className="mt-0.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] tracking-[0.18em] text-[#3E4148] uppercase">
                  <span>{ryze.category}</span>
                  {ryze.established && <span>{ryze.established}</span>}
                </div>
              </div>

              <p className="vt-stagger mt-2 max-w-[58ch] text-[12px] leading-[1.45] text-[#1F2227] lg:min-h-[54px]">
                {ryze.description}
              </p>

              <div className="vt-stagger mt-auto pt-3">
                <div className="border-b border-[#0A0A0A]/25 pb-1">
                  <p className="font-mono text-[9px] font-medium tracking-[0.2em] text-[#2B2E35] uppercase">
                    Areas of focus
                  </p>
                </div>

                <ul className="mt-2 grid grid-cols-1 gap-x-5 gap-y-1 sm:grid-cols-2">
                  {ryze.focusAreas.map((area) => (
                    <li key={area} className="text-[11.5px] leading-snug text-[#1A1C21]">
                      — {area}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="vt-stagger mt-3.5 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => onNavigate(ryze.route)}
                  className="group/btn relative cursor-pointer pb-0.5 font-mono text-[9.5px] font-medium tracking-[0.18em] text-[#050505] uppercase transition-colors hover:text-[#2F3238]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <span>Enquire about RYZE WORKS</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1"
                    >
                      ↗
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px bg-[#050505]/25"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#050505] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:scale-x-100"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="group/btn relative cursor-pointer pb-0.5 font-mono text-[9.5px] font-medium tracking-[0.18em] text-[#050505] uppercase transition-colors hover:text-[#2F3238]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <span>Contact</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover/btn:translate-x-1"
                    >
                      →
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px bg-[#050505]/25"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#050505] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:scale-x-100"
                  />
                </button>
              </div>
            </div>
          </article>

          {/* Right Column — SHADOWS SPHERE (Dark Surface) */}
          <article className="vt-card flex flex-col bg-[#0A0A0B] text-white">
            <button
              type="button"
              onClick={() => onNavigate(shadows.route)}
              aria-label="Open SHADOWS SPHERE venture page"
              className="vt-img-right group/img relative block h-[145px] w-full cursor-pointer overflow-hidden bg-[#121315] text-left sm:h-[155px] lg:h-[152px] xl:h-[180px]"
            >
              <img
                src="/assets/ventures/shadows-servers.jpg"
                alt="Monochrome architectural enterprise data center corridor representing SHADOWS SPHERE"
                className="h-full w-full object-cover object-center grayscale transition-[transform,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/img:scale-[1.035] group-hover/img:brightness-110"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 bottom-3 flex h-7 w-7 items-center justify-center bg-white/90 font-mono text-[11px] text-[#050505] opacity-0 transition-all duration-300 group-hover/img:translate-x-0.5 group-hover/img:-translate-y-0.5 group-hover/img:opacity-100"
              >
                ↗
              </span>
            </button>

            <div className="flex flex-1 flex-col p-4 sm:px-6 sm:py-4">
              <div className="vt-stagger">
                <h2 className="font-display text-[clamp(1.35rem,1.75vw,1.7rem)] leading-tight font-semibold tracking-[-0.03em] text-white">
                  {shadows.name}
                </h2>
                <div className="mt-0.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] tracking-[0.18em] text-[#B8BCC4] uppercase">
                  <span>{shadows.category}</span>
                </div>
              </div>

              <p className="vt-stagger mt-2 max-w-[58ch] text-[12px] leading-[1.45] text-[#D0D3DA] lg:min-h-[54px]">
                {shadows.description}
              </p>

              <div className="vt-stagger mt-auto pt-3">
                <div className="border-b border-white/22 pb-1">
                  <p className="font-mono text-[9px] font-medium tracking-[0.2em] text-[#D0D3DA] uppercase">
                    Areas of focus
                  </p>
                </div>

                <ul className="mt-2 grid grid-cols-1 gap-x-5 gap-y-1 sm:grid-cols-2">
                  {shadows.focusAreas.map((area) => (
                    <li key={area} className="text-[11.5px] leading-snug text-[#E4E6EB]">
                      — {area}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="vt-stagger mt-3.5 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => onNavigate(shadows.route)}
                  className="group/btn relative cursor-pointer pb-0.5 font-mono text-[9.5px] font-medium tracking-[0.18em] text-white uppercase transition-colors hover:text-[#D7D7D7]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <span>{shadows.cta}</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1"
                    >
                      ↗
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px bg-white/30"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-white transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:scale-x-100"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="group/btn relative cursor-pointer pb-0.5 font-mono text-[9.5px] font-medium tracking-[0.18em] text-white uppercase transition-colors hover:text-[#D7D7D7]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <span>Contact</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover/btn:translate-x-1"
                    >
                      →
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px bg-white/30"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-white transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:scale-x-100"
                  />
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  )
}
