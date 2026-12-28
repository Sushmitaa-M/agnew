import { useEffect, useRef, useState } from 'react'
import { createVentureStudioTimeline } from '@/animations/ventureStudioTimeline'
import { SplitText } from '@/components/common/SplitText'
import { PathwayCard } from '@/components/venture-studio/PathwayCard'
import { BRAND_CONTENT, VENTURE_PATHWAYS, type AppRoute } from '@/data/aintrixData'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface VentureStudioSectionProps {
  onNavigate: (route: AppRoute) => void
}

/**
 * Section 05 — Venture Studio:
 * Four vertical architectural pathway panels with accessible click-to-inspect
 * details and direct application links.
 */
export function VentureStudioSection({ onNavigate }: VentureStudioSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const prefersReducedMotion = useReducedMotion()
  const [selectedSlug, setSelectedSlug] = useState<string>(VENTURE_PATHWAYS[0].slug)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    return createVentureStudioTimeline(el, prefersReducedMotion)
  }, [prefersReducedMotion])

  return (
    <section
      id="venture-studio"
      ref={sectionRef}
      aria-label="AINTRIX Venture Studio"
      className="relative border-t border-white/10 bg-[#050505] py-24 sm:py-32"
    >
      <div className="aintrix-container">
        <div className="mb-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] tracking-[0.26em] text-[#AFAFAF] uppercase">
              {BRAND_CONTENT.ventureStudio.label}
            </p>
            <SplitText
              as="h2"
              text={BRAND_CONTENT.ventureStudio.headline}
              className="mt-3 font-display text-[clamp(2rem,4vw,3.8rem)] leading-[1.04] font-medium tracking-[-0.025em] text-white"
            />
          </div>
          <div className="lg:col-span-5">
            <p className="border-l border-white/15 pl-5 text-sm leading-relaxed text-[#D7D7D7] sm:text-base">
              {BRAND_CONTENT.ventureStudio.supporting}
            </p>
          </div>
        </div>

        {/* Four Interactive Vertical Architectural Panels */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {VENTURE_PATHWAYS.map((pathway) => (
            <PathwayCard
              key={pathway.slug}
              pathway={pathway}
              isSelected={selectedSlug === pathway.slug}
              onSelect={() => setSelectedSlug(pathway.slug)}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
