import { useEffect, useRef } from 'react'
import { getGsap } from '@/animations/gsap'
import { BuildingEmergence } from '@/components/hero/BuildingEmergence'
import { HeroContent } from '@/components/hero/HeroContent'
import { BRAND_CONTENT, type AppRoute } from '@/data/aintrixData'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export interface ArchitecturalHeroProps {
  active: boolean
  onExplore: () => void
  onNavigate?: (route: AppRoute, sectionId?: string) => void
}

function smoothstep01(value: number): number {
  const clamped = Math.max(0, Math.min(1, value))
  return clamped * clamped * (3 - 2 * clamped)
}

/**
 * Full-bleed sticky scroll hero pairing the editorial manifesto with the
 * 120-frame Full-HD architectural emergence sequence, followed by the Philosophy bridge.
 */
export function ArchitecturalHero({
  active,
  onExplore,
  onNavigate,
}: ArchitecturalHeroProps) {
  const reducedMotion = useReducedMotion()
  const heroRef = useRef<HTMLElement>(null)
  const leftScrimRef = useRef<HTMLDivElement>(null)
  const contentLayerRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef(0)

  useEffect(() => {
    const heroEl = heroRef.current
    if (!heroEl) return

    const contentLayer = contentLayerRef.current
    const leftScrim = leftScrimRef.current
    const progressBar = progressBarRef.current

    if (reducedMotion) {
      progressRef.current = 1
      if (contentLayer) {
        contentLayer.style.opacity = '1'
        contentLayer.style.transform = ''
        contentLayer.style.visibility = 'visible'
        contentLayer.removeAttribute('aria-hidden')
      }
      if (leftScrim) {
        leftScrim.style.opacity = '1'
      }
      return
    }

    const { gsap, ScrollTrigger } = getGsap()

    const applyScrollVisuals = (progress: number) => {
      progressRef.current = progress

      // Smoothly lift & dissolve editorial overlay early in scroll to reveal RYZEWORKS & full monument
      const overlayT = smoothstep01((progress - 0.06) / 0.34)
      const contentOpacity = 1 - overlayT

      if (contentLayer) {
        contentLayer.style.opacity = String(contentOpacity)
        contentLayer.style.transform = `translate3d(0, ${(-28 * overlayT).toFixed(2)}px, 0)`
        if (contentOpacity < 0.04) {
          contentLayer.style.visibility = 'hidden'
          contentLayer.setAttribute('aria-hidden', 'true')
        } else {
          contentLayer.style.visibility = 'visible'
          contentLayer.removeAttribute('aria-hidden')
        }
      }

      if (leftScrim) {
        leftScrim.style.opacity = String(1 - 0.85 * overlayT)
      }

      if (progressBar) {
        progressBar.style.transform = `scaleX(${Math.max(0, Math.min(1, progress)).toFixed(4)})`
      }
    }

    const ctx = gsap.context(() => {
      const trigger = ScrollTrigger.create({
        trigger: heroEl,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          applyScrollVisuals(self.progress)
        },
        onRefresh: (self) => {
          applyScrollVisuals(self.progress)
        },
      })

      applyScrollVisuals(trigger.progress)
    }, heroRef)

    if (active) {
      ScrollTrigger.refresh()
    }

    return () => {
      ctx.revert()
    }
  }, [active, reducedMotion])

  return (
    <section
      id="hero"
      ref={heroRef}
      aria-label="Architectural Hero"
      className={
        reducedMotion
          ? 'relative min-h-dvh w-full overflow-x-clip bg-[#050505]'
          : 'relative h-[280dvh] w-full overflow-x-clip bg-[#050505]'
      }
    >
      <div
        className={
          reducedMotion
            ? 'relative min-h-dvh w-full overflow-hidden bg-[#050505]'
            : 'sticky top-0 h-dvh w-full overflow-hidden bg-[#050505]'
        }
      >
        {/* Full-HD 1080p monument emergence frame sequence */}
        <div className="absolute inset-0">
          <BuildingEmergence active={active} progressRef={progressRef} />
        </div>

        {/* Left editorial readability scrim without hiding the monument */}
        <div
          ref={leftScrimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#050505]/92 via-[#050505]/45 to-transparent lg:via-[#050505]/30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32 bg-gradient-to-t from-[#050505] to-transparent"
        />

        <div ref={contentLayerRef} className="relative z-20 h-full w-full">
          <HeroContent
            visible={active}
            onExplore={onExplore}
            onNavigate={onNavigate ?? ((_route, sectionId) => {
              if (sectionId) {
                document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
              }
            })}
          />
        </div>

        {!reducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[2px] bg-white/10"
          >
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left scale-x-0 bg-white/60 will-change-transform"
            />
          </div>
        )}
      </div>
    </section>
  )
}

/**
 * Editorial Philosophy bridge connecting into the Ecosystem venture section.
 */
export function PhilosophySection() {
  return (
    <section
      id="philosophy"
      aria-label="AINTRIX Philosophy"
      className="relative border-t border-white/10 bg-[#050505] px-6 py-28 sm:px-10 sm:py-36 lg:px-16"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#AFAFAF]">
            {BRAND_CONTENT.philosophy.label}
          </p>
        </div>
        <div className="lg:col-span-8">
          <h2 className="font-display text-3xl font-light leading-[1.12] tracking-[-0.025em] text-[#FFFFFF] sm:text-5xl lg:text-6xl">
            {BRAND_CONTENT.philosophy.headline}
          </h2>
        </div>
      </div>
    </section>
  )
}
