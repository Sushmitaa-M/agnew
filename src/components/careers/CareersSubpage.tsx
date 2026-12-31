import { useLayoutEffect, useRef, useState } from 'react'
import { getGsap } from '@/animations/gsap'
import type { AppRoute } from '@/data/aintrixData'
import { CAREERS_CONTENT } from '@/data/subpageContent'
import { useReducedMotion } from '@/hooks/useReducedMotion'

type RoleEntityKey = 'aintrix' | 'ryze' | 'shadows'

interface RoleTabSpec {
  id: RoleEntityKey
  label: string
  emptyDetail: string
}

const ROLE_TABS: readonly RoleTabSpec[] = [
  {
    id: 'aintrix',
    label: 'AINTRIX',
    emptyDetail:
      'When verified positions open at AINTRIX, they will appear here with full role details.',
  },
  {
    id: 'ryze',
    label: 'RYZE WORKS',
    emptyDetail:
      'When verified positions open at RYZE WORKS, they will appear here with full role details.',
  },
  {
    id: 'shadows',
    label: 'SHADOWS SPHERE',
    emptyDetail:
      'When verified positions open at SHADOWS SPHERE, they will appear here with full role details.',
  },
]

interface CareersSubpageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

/**
 * `/careers` — Monochrome editorial layout matching the approved reference:
 * split hero headline, wide monochrome team banner with parallax, 4-column
 * working principles row with hover interactions, and interactive off-white
 * `Explore roles.` strip.
 */
export function CareersSubpage({ onNavigate }: CareersSubpageProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [activeTab, setActiveTab] = useState<RoleEntityKey>('aintrix')
  const reducedMotion = useReducedMotion()

  const currentTab = ROLE_TABS.find((t) => t.id === activeTab) ?? ROLE_TABS[0]

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || reducedMotion) return

    const { gsap, ScrollTrigger } = getGsap()
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cr-reveal',
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
        },
      )

      gsap.fromTo(
        '.cr-banner-wrap',
        { y: 28, opacity: 0, clipPath: 'inset(10% 0% 10% 0%)' },
        {
          y: 0,
          opacity: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.9,
          delay: 0.1,
          ease: 'power3.out',
        },
      )

      // Cinematic scrubbed parallax zoom + optical drift on the wide team banner image
      gsap.fromTo(
        '.cr-banner-img',
        { yPercent: -14, scale: 1.22, filter: 'grayscale(100%) contrast(1.22) brightness(0.86)' },
        {
          yPercent: 14,
          scale: 1.04,
          filter: 'grayscale(100%) contrast(1.06) brightness(1)',
          ease: 'none',
          scrollTrigger: {
            trigger: '.cr-banner-wrap',
            start: 'top 95%',
            end: 'bottom 5%',
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        },
      )

      // Subtle counter-parallax on the floating Explore Roles button
      gsap.fromTo(
        '.cr-banner-cta',
        { y: 12 },
        {
          y: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: '.cr-banner-wrap',
            start: 'top 90%',
            end: 'bottom 10%',
            scrub: 0.55,
            invalidateOnRefresh: true,
          },
        },
      )

      gsap.fromTo(
        '.cr-principle-card',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#careers-principles',
            start: 'top 90%',
            toggleActions: 'play none none reverse',
          },
        },
      )

      gsap.fromTo(
        '.cr-roles-reveal',
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#careers-roles',
            start: 'top 92%',
            toggleActions: 'play none none reverse',
          },
        },
      )

      const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
      return () => cancelAnimationFrame(raf)
    }, root)

    return () => ctx.revert()
  }, [reducedMotion])

  const scrollToRoles = () => {
    const target = document.getElementById('careers-roles')
    if (!target) return
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' })
  }

  return (
    <div ref={rootRef} className="w-full bg-[#050505] pt-16 text-white">
      {/* ── Band 1: Split Headline + Copy, Banner, Working Principles ──────── */}
      <section className="aintrix-container pt-10 pb-12 sm:pt-12 sm:pb-14">
        <p className="cr-reveal font-mono text-[10.5px] tracking-[0.22em] text-[#B8BCC4] uppercase">
          Careers
        </p>

        {/* Split Hero Header */}
        <div className="mt-4 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-0">
          <div className="cr-reveal lg:col-span-7 lg:pr-10">
            <h1 className="font-display text-[clamp(2.9rem,6vw,5.1rem)] leading-[0.94] font-semibold tracking-[-0.04em] text-white">
              Build what
              <br />
              comes next.
            </h1>
          </div>

          <div className="cr-reveal space-y-4 text-[13.5px] leading-relaxed text-[#C9CDD4] lg:col-span-5 lg:border-l lg:border-white/18 lg:pl-10">
            {CAREERS_CONTENT.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>

        {/* Band 2: Wide Monochrome Team Banner */}
        <div className="cr-banner-wrap group relative mt-9 overflow-hidden bg-[#121315] sm:mt-10">
          <div className="relative h-[220px] w-full overflow-hidden sm:h-[260px] lg:h-[290px]">
            <img
              src="/assets/careers/team-banner.jpg"
              alt="AINTRIX team collaborating around a sunlit architectural table"
              className="cr-banner-img h-full w-full object-cover object-center grayscale contrast-[1.06] transition-[transform,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.05] group-hover:contrast-[1.12]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/12 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full"
            />
          </div>

          <button
            type="button"
            onClick={scrollToRoles}
            className="cr-banner-cta absolute right-5 bottom-5 cursor-pointer bg-[#F5F5F3] px-5 py-2.5 font-mono text-[10px] font-medium tracking-[0.2em] text-[#050505] uppercase shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition-all duration-300 will-change-transform hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_16px_38px_rgba(0,0,0,0.6)] sm:right-6 sm:bottom-6"
          >
            Explore roles ↘
          </button>
        </div>

        {/* Band 3: Our working principles (4-column grid with vertical rules) */}
        <div id="careers-principles" className="mt-10 sm:mt-11">
          <h2 className="cr-reveal font-display text-[clamp(1.2rem,1.7vw,1.45rem)] font-semibold tracking-[-0.02em] text-white">
            Our working principles
          </h2>

          <div className="mt-5 grid grid-cols-1 divide-y divide-white/12 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
            {CAREERS_CONTENT.principles.map((p, idx) => (
              <article
                key={p.title}
                className={`cr-principle-card group relative overflow-hidden px-4 py-5 transition-colors duration-300 hover:bg-white/[0.04] sm:px-6 ${
                  idx > 0 ? 'lg:border-l lg:border-white/16' : 'lg:pl-0'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[1px] origin-left scale-x-0 bg-white/70 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                />
                <div className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-1">
                  <h3 className="font-display text-[19px] font-semibold tracking-[-0.02em] text-white">
                    {p.title}
                  </h3>
                  <p className="mt-2.5 max-w-[26ch] text-[12.5px] leading-relaxed text-[#BFC3CB] transition-colors duration-300 group-hover:text-white/90">
                    {p.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Band 4: Crisp Off-White Explore Roles Strip ────────────────────── */}
      <section
        id="careers-roles"
        className="w-full bg-[#ECECEA] py-9 text-[#0A0A0A] sm:py-10"
      >
        <div className="aintrix-container grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-0">
          {/* Left Heading */}
          <div className="cr-roles-reveal lg:col-span-3 lg:border-r lg:border-[#0A0A0A]/22 lg:pr-8">
            <h2 className="font-display text-[clamp(2rem,3vw,2.65rem)] leading-[0.95] font-semibold tracking-[-0.035em] text-[#050505]">
              Explore
              <br />
              roles.
            </h2>
          </div>

          {/* Right Tabbed Status & CTA */}
          <div className="cr-roles-reveal lg:col-span-9 lg:pl-10">
            {/* Entity tabs */}
            <div
              role="tablist"
              aria-label="Explore roles by organisation"
              className="flex flex-wrap items-center gap-7 border-b border-[#0A0A0A]/18"
            >
              {ROLE_TABS.map((tab) => {
                const isActive = tab.id === activeTab
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative cursor-pointer pb-2.5 font-mono text-[10.5px] font-medium tracking-[0.18em] uppercase transition-colors duration-200 ${
                      isActive
                        ? 'text-[#050505]'
                        : 'text-[#5C6068] hover:text-[#050505]'
                    }`}
                  >
                    {tab.label}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-[-1px] h-[2px] origin-left bg-[#050505] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </button>
                )
              })}
            </div>

            {/* Active panel */}
            <div
              role="tabpanel"
              className="mt-5 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center"
            >
              <div className="transition-all duration-300">
                <h3 className="font-display text-[clamp(1.2rem,1.8vw,1.5rem)] font-semibold tracking-[-0.025em] text-[#050505]">
                  No confirmed public vacancies
                </h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[#353840]">
                  {currentTab.emptyDetail}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('/venture-studio/join-venture')}
                className="group shrink-0 cursor-pointer bg-[#050505] px-6 py-3 font-mono text-[10px] font-medium tracking-[0.2em] text-white uppercase transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1E2025] hover:shadow-[0_12px_28px_rgba(0,0,0,0.2)]"
              >
                <span className="inline-flex items-center gap-2">
                  <span>Join a venture</span>
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
