import { useEffect, useRef } from 'react'
import { createInstitutionsTimeline } from '@/animations/ventureStudioTimeline'
import { SplitText } from '@/components/common/SplitText'
import { BRAND_CONTENT, type AppRoute } from '@/data/aintrixData'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface InstitutionsSectionProps {
  onNavigate: (route: AppRoute) => void
}

/**
 * Section 06 — Institutional Partnerships:
 * Editorial layout with masked monochrome architectural photography,
 * parallax, horizontal structural rules, and verified collaboration models.
 */
export function InstitutionsSection({ onNavigate }: InstitutionsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const imageWrapRef = useRef<HTMLDivElement>(null)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    const sec = sectionRef.current
    const img = imageWrapRef.current
    if (!sec || !img) return
    return createInstitutionsTimeline(sec, img, prefersReducedMotion)
  }, [prefersReducedMotion])

  return (
    <section
      id="institutions"
      ref={sectionRef}
      aria-label="Institutional Partnerships"
      className="relative border-t border-white/10 bg-[#08080A] py-24 sm:py-32"
    >
      <div className="aintrix-container">
        {/* Editorial Heading & Masked Architectural Photograph */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] tracking-[0.26em] text-[#AFAFAF] uppercase">
              {BRAND_CONTENT.institutions.label}
            </p>
            <SplitText
              as="h2"
              text={BRAND_CONTENT.institutions.headline}
              className="mt-3 font-display text-[clamp(2rem,4vw,3.75rem)] leading-[1.04] font-medium tracking-[-0.025em] text-white"
            />
            <p className="mt-6 max-w-xl text-sm leading-relaxed text-[#D7D7D7] sm:text-base">
              {BRAND_CONTENT.institutions.summary}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/partners')}
                className="cursor-pointer border border-white bg-white px-6 py-3 font-mono text-xs font-medium tracking-[0.18em] text-[#050505] uppercase transition-colors hover:bg-[#F2F2F0]"
              >
                {BRAND_CONTENT.institutions.cta}
              </button>
              <span className="font-mono text-[11px] tracking-[0.18em] text-[#AFAFAF] uppercase">
                Seven Programme Areas • Pilot Ready
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div
              ref={imageWrapRef}
              className="relative aspect-[16/10] w-full overflow-hidden border border-white/15 bg-[#050505]"
            >
              <img
                src="/assets/institutions-arch.jpg"
                alt="Monochrome brutalist-glass institutional research atrium"
                loading="lazy"
                className="h-full w-full object-cover grayscale"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#050505]/70 via-transparent to-transparent"
              />
            </div>
          </div>
        </div>

        {/* Three-Column Structured Collaboration Breakdown */}
        <div className="mt-16 grid grid-cols-1 gap-8 border-t border-white/12 pt-12 md:grid-cols-3">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#AFAFAF] uppercase">
              01 / WHAT AINTRIX PROVIDES
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#D7D7D7]">
              {BRAND_CONTENT.institutions.provides.map((item) => (
                <li key={item} className="border-b border-white/8 pb-3">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#AFAFAF] uppercase">
              02 / WHAT INSTITUTIONS CONTRIBUTE
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#D7D7D7]">
              {BRAND_CONTENT.institutions.contributes.map((item) => (
                <li key={item} className="border-b border-white/8 pb-3">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#AFAFAF] uppercase">
              03 / PARTNERSHIP PROCESS & PILOTS
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#D7D7D7]">
              {BRAND_CONTENT.institutions.process.map((item) => (
                <li key={item} className="border-b border-white/8 pb-3">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
