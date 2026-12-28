import { useEffect, useRef } from 'react'
import { createClosingTimeline } from '@/animations/footerTimeline'
import { SplitText } from '@/components/common/SplitText'
import { BRAND_CONTENT, type AppRoute } from '@/data/aintrixData'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface ClosingSectionProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

/**
 * Section 08 — Closing Story:
 * Camera pulls away into a quiet, monumental dark horizon leading into the footer.
 */
export function ClosingSection({ onNavigate }: ClosingSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const horizonRef = useRef<HTMLDivElement>(null)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    const sec = sectionRef.current
    const hor = horizonRef.current
    if (!sec || !hor) return
    return createClosingTimeline(sec, hor, prefersReducedMotion)
  }, [prefersReducedMotion])

  return (
    <section
      id="closing"
      ref={sectionRef}
      aria-label="Closing Statement"
      className="relative overflow-hidden border-t border-white/10 bg-[#050505] py-28 sm:py-36"
    >
      {/* Subtle Architectural Horizon Glow Pulling Away */}
      <div
        ref={horizonRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 48% at 50% 100%, rgba(255,255,255,0.1) 0%, rgba(17,17,17,0.45) 45%, rgba(5,5,5,1) 80%)',
        }}
      />

      <div className="aintrix-container relative z-10 text-center">
        <p className="font-mono text-[11px] tracking-[0.3em] text-[#AFAFAF] uppercase">
          {BRAND_CONTENT.closing.supporting}
        </p>

        <SplitText
          as="h2"
          text={BRAND_CONTENT.closing.headline}
          className="mx-auto mt-5 max-w-4xl font-display text-[clamp(2.2rem,5.2vw,4.8rem)] leading-[1.02] font-medium tracking-[-0.03em] text-white"
        />

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/venture-studio', 'venture-studio')}
            className="cursor-pointer border border-white bg-white px-7 py-3.5 font-mono text-xs font-medium tracking-[0.2em] text-[#050505] uppercase transition-colors hover:bg-[#F2F2F0]"
          >
            {BRAND_CONTENT.closing.primaryCta}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="cursor-pointer border border-white/25 bg-[#111111]/80 px-7 py-3.5 font-mono text-xs tracking-[0.2em] text-white uppercase transition-colors hover:border-white"
          >
            {BRAND_CONTENT.closing.secondaryCta}
          </button>
        </div>
      </div>
    </section>
  )
}
