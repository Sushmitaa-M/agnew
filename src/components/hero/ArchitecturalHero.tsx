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
  const cameraRef = useRef<HTMLDivElement>(null)
  const emptyGroundRef = useRef<HTMLDivElement>(null)
  const leftScrimRef = useRef<HTMLDivElement>(null)
  const contentLayerRef = useRef<HTMLDivElement>(null)
  const lakeTitleRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef(0)
  const didPullbackRef = useRef(false)

  // Phase 3 subtle camera pullback (scale 1.04 → 1) when the splash aperture opens
  useEffect(() => {
    const cam = cameraRef.current
    if (!cam) return
    if (reducedMotion) {
      cam.style.transform = ''
      return
    }
    if (!active) {
      cam.style.transform = 'scale(1.04)'
      return
    }
    if (didPullbackRef.current) return
    didPullbackRef.current = true
    const { gsap } = getGsap()
    const tween = gsap.fromTo(
      cam,
      { scale: 1.04 },
      { scale: 1, duration: 1.15, ease: 'power3.out', clearProps: 'transform' },
    )
    return () => {
      tween.kill()
    }
  }, [active, reducedMotion])

  useEffect(() => {
    const heroEl = heroRef.current
    if (!heroEl) return

    const contentLayer = contentLayerRef.current
    const emptyGround = emptyGroundRef.current
    const lakeTitle = lakeTitleRef.current
    const leftScrim = leftScrimRef.current
    const progressBar = progressBarRef.current

    if (reducedMotion) {
      progressRef.current = 1
      if (emptyGround) emptyGround.style.opacity = '0'
      if (contentLayer) {
        contentLayer.style.opacity = '1'
        contentLayer.style.transform = ''
        contentLayer.style.visibility = 'visible'
        contentLayer.removeAttribute('aria-hidden')
      }
      if (lakeTitle) lakeTitle.style.opacity = '0'
      if (leftScrim) leftScrim.style.opacity = '1'
      return
    }

    const { gsap, ScrollTrigger } = getGsap()

    const applyScrollVisuals = (progress: number) => {
      progressRef.current = progress

      // Smoothly dissolve the minimal empty architectural ground into the rising
      // 120-frame building emergence sequence as the visitor begins scrolling.
      const groundOut = smoothstep01((progress - 0.02) / 0.24)
      if (emptyGround) {
        emptyGround.style.opacity = String(1 - groundOut)
        emptyGround.style.transform = `scale(${(1 + groundOut * 0.04).toFixed(4)})`
        emptyGround.style.visibility = groundOut < 0.99 ? 'visible' : 'hidden'
      }

      // Smoothly dissolve the initial left-aligned hero block so all 3 buildings
      // (RYZEWORKS, AINTRIX, SHADOWS SPHERE) stand 100% unobstructed.
      const outT = smoothstep01((progress - 0.05) / 0.30)
      if (contentLayer) {
        const op = 1 - outT
        contentLayer.style.opacity = String(op)
        contentLayer.style.transform = `translate3d(0, ${(18 * outT).toFixed(2)}px, 0)`
        if (op < 0.03) {
          contentLayer.style.visibility = 'hidden'
          contentLayer.setAttribute('aria-hidden', 'true')
        } else {
          contentLayer.style.visibility = 'visible'
          contentLayer.removeAttribute('aria-hidden')
        }
      }

      // Slightly taller bottom gradient scrim so white lake copy & CTAs read razor-sharp
      const inT = smoothstep01((progress - 0.16) / 0.34)
      if (lakeTitle) {
        lakeTitle.style.opacity = String(inT)
        lakeTitle.style.transform = `translate3d(-50%, ${((1 - inT) * 24).toFixed(2)}px, 0)`
        lakeTitle.style.visibility = inT > 0.02 ? 'visible' : 'hidden'
        lakeTitle.style.pointerEvents = inT > 0.5 ? 'auto' : 'none'
      }

      if (leftScrim) {
        leftScrim.style.opacity = String(Math.max(0, 0.9 - 0.9 * outT))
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
        scrub: 0.25,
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
        <div ref={cameraRef} className="absolute inset-0 origin-center will-change-transform">
          <BuildingEmergence active={active} progressRef={progressRef} />
        </div>

        {/* Clean empty architectural ground shown at scroll=0 before buildings rise */}
        {!reducedMotion && (
          <div
            ref={emptyGroundRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[5] origin-center will-change-[opacity,transform]"
            style={{
              background:
                'radial-gradient(ellipse 90% 44% at 62% 72%, rgba(255,255,255,0.065) 0%, rgba(16,17,20,0.9) 50%, #040405 100%), linear-gradient(180deg, #030304 0%, #08090b 65%, #040405 100%)',
            }}
          >
            {/* Soft atmospheric mist (no hard horizon line) */}
            <div
              className="absolute inset-x-0 top-[54%] h-[22%]"
              style={{
                background:
                  'radial-gradient(ellipse 58% 100% at 60% 80%, rgba(255,255,255,0.065) 0%, transparent 72%)',
              }}
            />
          </div>
        )}

        {/* Balanced left readability scrim that keeps the entire rising monument clear */}
        <div
          ref={leftScrimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#050505]/76 via-[#050505]/26 to-transparent lg:via-[#050505]/18"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-56 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent"
        />

        <div ref={contentLayerRef} className="relative z-20 h-full w-full will-change-transform">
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

        {/* Crisp centered 2-line headline + CTAs tucked cleanly inside the bottom lake */}
        <div
          ref={lakeTitleRef}
          className="pointer-events-none absolute bottom-14 left-1/2 z-20 hidden w-full max-w-4xl px-6 text-center opacity-0 will-change-transform sm:block"
          style={{ visibility: 'hidden' }}
        >
          <p className="font-display text-[clamp(1.2rem,2.15vw,2.05rem)] leading-[1.06] font-medium tracking-[-0.028em] text-white uppercase [text-shadow:0_2px_24px_rgba(0,0,0,0.9)]">
            <span className="block whitespace-nowrap">WE BUILD THE STRUCTURES</span>
            <span className="block whitespace-nowrap">BEHIND WHAT COMES NEXT.</span>
          </p>
          <div className="pointer-events-auto mt-3 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onExplore}
              className="cursor-pointer border border-white bg-white px-5 py-2 font-mono text-[10px] font-medium tracking-[0.18em] text-[#050505] uppercase transition-colors hover:bg-[#F2F2F0]"
            >
              {BRAND_CONTENT.hero.primaryCta}
            </button>
            <button
              type="button"
              onClick={() =>
                (onNavigate ?? ((_r, id) => id && document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })))(
                  '/ventures',
                  'ecosystem',
                )
              }
              className="cursor-pointer border border-white/30 bg-[#0d0e10]/85 px-5 py-2 font-mono text-[10px] tracking-[0.18em] text-white uppercase backdrop-blur-xs transition-colors hover:border-white"
            >
              {BRAND_CONTENT.hero.secondaryCta}
            </button>
          </div>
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
