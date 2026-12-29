import { useEffect, useRef } from 'react'
import { getGsap } from '@/animations/gsap'
import { SplitText } from '@/components/common/SplitText'
import { BRAND_CONTENT, type AppRoute } from '@/data/aintrixData'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface HeroContentProps {
  visible: boolean
  onExplore: () => void
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

/**
 * Editorial hero overlay positioned cleanly on the left so the AINTRIX
 * 3D architectural monument commands the visual stage on the right.
 */
export function HeroContent({ visible, onExplore, onNavigate }: HeroContentProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const metaRef = useRef<HTMLDivElement>(null)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    if (!visible || prefersReducedMotion) return
    const meta = metaRef.current
    if (!meta) return

    const { gsap } = getGsap()
    const ctx = gsap.context(() => {
      gsap.fromTo(
        meta.children,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          delay: 0.25,
          ease: 'power3.out',
        },
      )
    }, meta)

    return () => ctx.revert()
  }, [prefersReducedMotion, visible])

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none relative z-20 flex min-h-dvh w-full flex-col justify-end pt-24 pb-10 sm:justify-center sm:pb-12"
    >
      <div className="aintrix-container">
        <div className="pointer-events-auto max-w-lg lg:max-w-[31rem]">
          <p className="mb-3 font-mono text-[11px] tracking-[0.28em] text-[#D2D4D8] uppercase [text-shadow:0_1px_14px_rgba(0,0,0,0.65)]">
            {BRAND_CONTENT.hero.label}
          </p>

          {visible && (
            <SplitText
              as="h1"
              text={BRAND_CONTENT.hero.headline}
              immediate
              delay={0.05}
              className="font-display text-[clamp(2rem,3.6vw,3.55rem)] leading-[1.03] font-medium tracking-[-0.03em] text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.65)]"
            />
          )}

          <div ref={metaRef}>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#E2E3E6] sm:text-[15px] [text-shadow:0_1px_14px_rgba(0,0,0,0.65)]">
              {BRAND_CONTENT.hero.supporting}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onExplore}
                className="cursor-pointer border border-white bg-white px-6 py-3 font-mono text-xs font-medium tracking-[0.18em] text-[#050505] uppercase transition-colors hover:bg-[#F2F2F0]"
              >
                {BRAND_CONTENT.hero.primaryCta}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/ventures', 'ecosystem')}
                className="cursor-pointer border border-white/25 bg-[#111111]/75 px-6 py-3 font-mono text-xs tracking-[0.18em] text-white uppercase backdrop-blur-xs transition-colors hover:border-white"
              >
                {BRAND_CONTENT.hero.secondaryCta}
              </button>
            </div>

            <div className="mt-10 flex items-center gap-3 text-[#AFAFAF]">
              <span className="h-5 w-px bg-white/40" aria-hidden="true" />
              <span className="font-mono text-[10px] tracking-[0.26em] uppercase">
                {BRAND_CONTENT.hero.scrollIndicator}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
