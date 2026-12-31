import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { getGsap } from '@/animations/gsap'
import { INDUSTRIES, type AppRoute } from '@/data/aintrixData'
import { FRONTIER_SUBPAGE_CONTENT } from '@/data/subpageContent'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface IndustriesSubpageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

const CARD_ITEMS = FRONTIER_SUBPAGE_CONTENT.industries.map((item, idx) => {
  const media = INDUSTRIES.find((i) => i.slug === item.slug)
  return {
    ...item,
    number: `0${idx + 1}`,
    indexLabel: String(idx + 1),
    image: media?.image ?? '',
    imageAlt: media?.imageAlt ?? item.title,
  }
})

/** Fixed card dimensions so scroll translation is mathematically exact and never clips text. */
const DESKTOP_CARD_W = 268
const DESKTOP_GAP = 22
const DESKTOP_STEP = DESKTOP_CARD_W + DESKTOP_GAP

/**
 * Light-editorial `/industries` showcase matching the approved reference:
 *   - Soft off-white architectural ground (#E9E9E6) with white navbar
 *   - Vertical 6-step timeline rail + stationary copy on the left (~42%)
 *   - Strictly clipped (`overflow-hidden`) horizontal card track on the right (~58%)
 *     using fixed card widths so the active card aligns cleanly and never clips.
 */
export function IndustriesSubpage({ onNavigate }: IndustriesSubpageProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const pinSectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const jumpRef = useRef<(idx: number) => void>(() => {})
  const reducedMotion = useReducedMotion()

  const active = CARD_ITEMS[activeIndex] ?? CARD_ITEMS[0]

  // Keep the fixed navbar white with dark ink while on the light /industries page
  useEffect(() => {
    const root = document.documentElement
    root.dataset.closingLightNav = 'true'
    return () => {
      delete root.dataset.closingLightNav
    }
  }, [])

  // Pinned vertical scroll → deterministic horizontal card track progression
  useLayoutEffect(() => {
    const section = pinSectionRef.current
    const track = trackRef.current
    if (!section || !track || reducedMotion) {
      jumpRef.current = (i: number) => setActiveIndex(i)
      return
    }

    const { gsap, ScrollTrigger } = getGsap()
    const mm = gsap.matchMedia()

    mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
      let lastIdx = 0
      const maxShift = (CARD_ITEMS.length - 1) * DESKTOP_STEP

      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * 2.1)}`,
        pin: true,
        scrub: 0.45,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const x = -self.progress * maxShift
          track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`

          const nextIdx = Math.min(
            CARD_ITEMS.length - 1,
            Math.max(0, Math.round(self.progress * (CARD_ITEMS.length - 1))),
          )
          if (nextIdx !== lastIdx) {
            lastIdx = nextIdx
            setActiveIndex(nextIdx)
          }
        },
      })

      jumpRef.current = (idx: number) => {
        const targetP = idx / (CARD_ITEMS.length - 1)
        window.scrollTo({
          top: st.start + targetP * (st.end - st.start),
          behavior: 'smooth',
        })
      }

      const raf = requestAnimationFrame(() => ScrollTrigger.refresh())

      return () => {
        cancelAnimationFrame(raf)
        st.kill()
        track.style.transform = ''
        jumpRef.current = (i: number) => setActiveIndex(i)
      }
    })

    return () => {
      mm.revert()
    }
  }, [reducedMotion])

  const handleStep = (delta: number) => {
    const next = Math.min(CARD_ITEMS.length - 1, Math.max(0, activeIndex + delta))
    jumpRef.current(next)
    setActiveIndex(next)
  }

  return (
    <div className="min-h-dvh w-full bg-[#E9E9E6] text-[#111111]">
      <section
        ref={pinSectionRef}
        aria-label="Frontier Industries"
        className="relative flex min-h-dvh flex-col bg-[#E9E9E6] pt-16"
      >
        {/* Top editorial bar */}
        <div className="aintrix-container shrink-0 pt-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#111111]/15 pb-5">
            <span className="font-mono text-[10.5px] font-medium tracking-[0.22em] text-[#45484F] uppercase">
              {FRONTIER_SUBPAGE_CONTENT.eyebrow}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('/', 'hero')}
              className="cursor-pointer border border-[#111111]/30 px-4 py-1.5 font-mono text-[10px] font-medium tracking-[0.18em] text-[#111111] uppercase transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-white"
            >
              ← Return to monument story
            </button>
          </div>
        </div>

        {/* Main split stage: left protected copy column + right clipped horizontal strip */}
        <div className="aintrix-container flex flex-1 items-center py-10 lg:py-8">
          <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* LEFT (~42%): Timeline rail + stationary heading & active copy (z-20, solid bg) */}
            <div className="relative z-20 flex items-start gap-6 bg-[#E9E9E6] lg:col-span-5 lg:gap-8 lg:pr-6">
              {/* Vertical 6-step timeline rail */}
              <div
                className="relative hidden flex-col items-center justify-between self-stretch py-1 sm:flex"
                aria-label="Industry index"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 bottom-3 left-1/2 w-px -translate-x-1/2 bg-[#111111]/25"
                />
                {CARD_ITEMS.map((item, idx) => {
                  const isActive = idx === activeIndex
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => jumpRef.current(idx)}
                      aria-label={`Show ${item.title}`}
                      aria-current={isActive ? 'step' : undefined}
                      className={`relative z-10 flex cursor-pointer items-center justify-center rounded-full transition-all duration-300 ${
                        isActive
                          ? 'h-7 w-7 bg-[#0A0A0A] font-mono text-[10px] font-semibold text-white shadow-sm'
                          : 'h-2.5 w-2.5 bg-[#0A0A0A]/80 hover:scale-125 hover:bg-[#0A0A0A]'
                      }`}
                    >
                      {isActive ? item.indexLabel : null}
                    </button>
                  )
                })}
              </div>

              {/* Copy block */}
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10.5px] font-medium tracking-[0.22em] text-[#555961] uppercase">
                  {FRONTIER_SUBPAGE_CONTENT.status}
                </p>

                <h1 className="mt-3 font-display text-[clamp(2.25rem,3.8vw,3.55rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-[#0E0E0E]">
                  Exploring what
                  <br />
                  comes next.
                </h1>

                <p className="mt-3 max-w-[40ch] text-[13px] leading-relaxed text-[#4E525A]">
                  {FRONTIER_SUBPAGE_CONTENT.intro}
                </p>

                <div key={active.slug} className="mt-6 border-t border-[#111111]/12 pt-5 transition-opacity duration-300">
                  <h2 className="font-display text-[clamp(1.2rem,1.65vw,1.5rem)] font-semibold tracking-[-0.025em] text-[#0E0E0E]">
                    {active.title}
                  </h2>
                  {active.subtitle && (
                    <p className="mt-1 font-mono text-[10px] font-medium tracking-[0.18em] text-[#555961] uppercase">
                      {active.subtitle}
                    </p>
                  )}
                  <p className="mt-3 max-w-[40ch] text-[13.5px] leading-relaxed text-[#2C2F36]">
                    {active.description}
                  </p>
                  <p className="mt-3 max-w-[40ch] border-l border-[#111111]/25 pl-3 text-[11px] leading-relaxed text-[#555961]">
                    {FRONTIER_SUBPAGE_CONTENT.disclaimer}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="mt-7 inline-flex cursor-pointer items-center gap-3 rounded-[4px] bg-[#0E0E0E] px-5 py-3 font-mono text-[10px] font-medium tracking-[0.2em] text-white uppercase transition-colors hover:bg-[#2A2C31]"
                >
                  <span>{FRONTIER_SUBPAGE_CONTENT.cta}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>

            {/* RIGHT (~58%): Strictly clipped horizontal card strip with fixed widths */}
            <div className="relative z-10 min-w-0 lg:col-span-7">
              <div className="overflow-x-auto px-1 pb-2 lg:overflow-hidden">
                <div
                  ref={trackRef}
                  className="flex w-max items-center will-change-transform lg:pr-[45vw]"
                  style={{ gap: `${DESKTOP_GAP}px` }}
                >
                  {CARD_ITEMS.map((item, idx) => {
                    const isActive = idx === activeIndex
                    return (
                      <button
                        key={item.slug}
                        data-ind-card
                        type="button"
                        onClick={() => {
                          if (isActive) {
                            onNavigate(`/industries/${item.slug}`)
                          } else {
                            jumpRef.current(idx)
                          }
                        }}
                        style={{ width: `${DESKTOP_CARD_W}px` }}
                        className={`group relative flex shrink-0 cursor-pointer flex-col justify-end overflow-hidden rounded-[12px] bg-[#141414] text-left shadow-[0_20px_48px_rgba(0,0,0,0.14)] transition-[height,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isActive
                            ? 'h-[390px] opacity-100 sm:h-[430px] lg:h-[min(60svh,465px)]'
                            : 'h-[330px] opacity-80 hover:opacity-100 sm:h-[365px] lg:h-[min(50svh,388px)]'
                        }`}
                      >
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.imageAlt}
                            className={`absolute inset-0 h-full w-full object-cover grayscale transition-transform duration-700 ease-out group-hover:scale-105 ${
                              isActive ? 'contrast-[1.08]' : 'brightness-90 contrast-[1.02]'
                            }`}
                          />
                        )}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/28 to-transparent"
                        />
                        <div className="relative z-10 p-5 text-white">
                          <p className="font-display text-[15px] leading-snug font-semibold tracking-[-0.015em]">
                            {item.number} – {item.title}
                          </p>
                          {item.subtitle && (
                            <p className="mt-1 font-mono text-[9.5px] tracking-[0.16em] text-white/75 uppercase">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Clean ← / → stepping controls directly beneath the active card */}
              <div className="mt-4 flex items-center gap-4 px-1">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  disabled={activeIndex === 0}
                  aria-label="Previous industry"
                  className="cursor-pointer px-1 py-1 text-lg leading-none text-[#111111] transition-opacity hover:opacity-65 disabled:cursor-default disabled:opacity-25"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  disabled={activeIndex === CARD_ITEMS.length - 1}
                  aria-label="Next industry"
                  className="cursor-pointer px-1 py-1 text-lg leading-none text-[#111111] transition-opacity hover:opacity-65 disabled:cursor-default disabled:opacity-25"
                >
                  →
                </button>
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#555961] uppercase">
                  {active.number} / 0{CARD_ITEMS.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
