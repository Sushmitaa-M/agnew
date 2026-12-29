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
      className="closing-rise-sheet relative flex min-h-[68svh] items-center overflow-hidden border-t border-black/10 bg-[#FAFAF8] py-24 sm:py-28"
    >
      {/* Subtle Architectural Horizon Glow */}
      <div
        ref={horizonRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 48% at 50% 100%, rgba(10,10,10,0.06) 0%, rgba(250,250,248,0) 72%)',
        }}
      />

      <div className="aintrix-container relative z-10 text-center">
        <p className="closing-rise-item font-mono text-[11px] tracking-[0.3em] text-[#5C6068] uppercase">
          {BRAND_CONTENT.closing.supporting}
        </p>

        <SplitText
          as="h2"
          text={BRAND_CONTENT.closing.headline}
          className="closing-rise-item mx-auto mt-5 max-w-4xl font-display text-[clamp(2.2rem,5.2vw,4.8rem)] leading-[1.02] font-medium tracking-[-0.03em] text-[#0A0A0A]"
        />

        <div className="closing-rise-item mt-10 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/venture-studio', 'venture-studio')}
            className="cursor-pointer border border-[#0A0A0A] bg-[#0A0A0A] px-7 py-3.5 font-mono text-xs font-medium tracking-[0.2em] text-white uppercase transition-colors hover:bg-[#222222]"
          >
            {BRAND_CONTENT.closing.primaryCta}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="cursor-pointer border border-[#0A0A0A]/25 bg-transparent px-7 py-3.5 font-mono text-xs tracking-[0.2em] text-[#0A0A0A] uppercase transition-colors hover:border-[#0A0A0A]"
          >
            {BRAND_CONTENT.closing.secondaryCta}
          </button>
        </div>
      </div>
    </section>
  )
}
