import { useLayoutEffect, useRef } from 'react'
import { getGsap } from '@/animations/gsap'
import type { AppRoute } from '@/data/aintrixData'
import { PEOPLE_CONTENT } from '@/data/subpageContent'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface FounderCardSpec {
  id: string
  entity: string
  name: string
  designation: string
  focus: string
  about: string
  responsibilities: readonly string[]
  image: string
  imageAlt: string
}

const FOUNDER_CARDS: readonly FounderCardSpec[] = [
  {
    id: 'aintrix',
    entity: 'AINTRIX',
    name: 'Founder name',
    designation: 'Parent Organisation',
    focus: 'Strategic direction, venture development and ecosystem governance.',
    about:
      'Oversees enterprise origination, strategic direction, and disciplined governance across the AINTRIX ecosystem.',
    responsibilities: [
      'Strategic direction & planning',
      'Enterprise development',
      'Ecosystem governance',
    ],
    image: '/assets/people/founder-aintrix.jpg',
    imageAlt: 'Placeholder portrait for AINTRIX founder',
  },
  {
    id: 'ryze',
    entity: 'RYZE WORKS',
    name: 'Founder name',
    designation: 'Creative Infrastructure',
    focus: 'Creative infrastructure and brand development.',
    about:
      'Leads creative infrastructure, brand architecture, and visual communication systems that support ventures within the ecosystem.',
    responsibilities: [
      'Brand strategy & identity',
      'Creative direction',
      'Design systems',
    ],
    image: '/assets/people/founder-ryze.jpg',
    imageAlt: 'Placeholder portrait for RYZE WORKS founder',
  },
  {
    id: 'shadows',
    entity: 'SHADOWS SPHERE',
    name: 'Founder name',
    designation: 'Enterprise Systems',
    focus: 'Enterprise technology, digital infrastructure and operational capabilities.',
    about:
      'Guides enterprise technology, digital infrastructure, and scalable operational platforms across business requirements.',
    responsibilities: [
      'Enterprise technology',
      'Digital infrastructure',
      'Operational systems',
    ],
    image: '/assets/people/founder-shadows.jpg',
    imageAlt: 'Placeholder portrait for SHADOWS SPHERE founder',
  },
]

interface PeopleSubpageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

/**
 * `/people` — Monochrome founding team layout matching the approved reference.
 * Hovering (or focusing) any portrait smoothly flips it 180° in 3D space to
 * reveal a crisp pure-white card back with high-contrast dark bio details.
 */
export function PeopleSubpage({ onNavigate }: PeopleSubpageProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || reducedMotion) return

    const { gsap, ScrollTrigger } = getGsap()
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.pp-reveal',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          stagger: 0.08,
          ease: 'power3.out',
        },
      )

      gsap.fromTo(
        '.pp-card-item',
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.1,
          delay: 0.08,
          ease: 'power3.out',
        },
      )

      // Subtle scroll-scrubbed depth drift across the left heading & 3 portrait cards
      gsap.to('.pp-hero-left', {
        y: -26,
        ease: 'none',
        scrollTrigger: {
          trigger: '#people-hero',
          start: 'top 64px',
          end: 'bottom 20%',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      })

      gsap.utils.toArray<HTMLElement>('.pp-card-parallax').forEach((card, i) => {
        gsap.to(card, {
          y: (i - 1) * -18 - 10,
          ease: 'none',
          scrollTrigger: {
            trigger: '#people-hero',
            start: 'top 64px',
            end: 'bottom 15%',
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        })
      })

      // White Individual Leadership Profiles strip glides up crisply on scroll
      gsap.fromTo(
        '.pp-profiles-reveal',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#people-profiles',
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

  return (
    <div ref={rootRef} className="w-full bg-[#050505] pt-16 text-white">
      {/* ── Band 1: Dark Split Founding Team Section ──────────────────────── */}
      <section
        id="people-hero"
        className="aintrix-container flex min-h-[calc(100svh-180px)] flex-col pt-7 pb-12 sm:pt-8 sm:pb-14"
      >
        <div className="pp-reveal flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-white/14 pb-5">
          <span className="font-mono text-[10.5px] tracking-[0.22em] text-[#B8BCC4] uppercase">
            {PEOPLE_CONTENT.eyebrow}
          </span>
          <button
            type="button"
            onClick={() => onNavigate('/', 'hero')}
            className="cursor-pointer border border-white/30 px-4 py-1.5 font-mono text-[10px] tracking-[0.18em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-[#050505]"
          >
            ← Return to monument story
          </button>
        </div>

        <div className="flex flex-1 items-center pt-10 lg:pt-12">
          <div className="grid w-full grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left column (~28%): Founding Team headline & copy */}
            <div className="pp-reveal pp-hero-left will-change-transform lg:col-span-3 lg:pr-2">
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#B8BCC4] uppercase">
                Founding team
              </p>
              <h1 className="mt-4 font-display text-[clamp(2.3rem,3.6vw,3.3rem)] leading-[0.98] font-semibold tracking-[-0.038em] text-white">
                The people
                <br />
                behind
                <br />
                AINTRIX.
              </h1>
              <p className="mt-6 max-w-[30ch] text-[13.5px] leading-relaxed text-[#C9CDD4]">
                {PEOPLE_CONTENT.intro}
              </p>
            </div>

            {/* Right column (~72%): 3 square portrait 3D hover-flip cards */}
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-3 lg:col-span-9">
              {FOUNDER_CARDS.map((card) => (
                <article
                  key={card.id}
                  tabIndex={0}
                  className="pp-card-item pp-card-parallax group flex flex-col will-change-transform focus:outline-none"
                >
                  {/* 3D Flip Portrait Stage */}
                  <div
                    className="relative aspect-square w-full cursor-pointer transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:shadow-[0_26px_60px_rgba(0,0,0,0.65),0_0_0_1px_rgba(255,255,255,0.28)] group-focus-visible:-translate-y-1.5 group-focus-visible:shadow-[0_26px_60px_rgba(0,0,0,0.65),0_0_0_1px_rgba(255,255,255,0.28)]"
                    style={{ perspective: '1200px' }}
                  >
                    <div
                      className="relative h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)] group-focus-visible:[transform:rotateY(180deg)]"
                    >
                      {/* Front Face: Monochrome portrait placeholder */}
                      <div className="absolute inset-0 overflow-hidden bg-[#161719] [backface-visibility:hidden] [-webkit-backface-visibility:hidden]">
                        <img
                          src={card.image}
                          alt={card.imageAlt}
                          className="h-full w-full object-cover object-top grayscale contrast-[1.06] transition-[transform,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:contrast-[1.12]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity duration-500 group-hover:opacity-80"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                        />
                        <span className="pointer-events-none absolute right-3 bottom-3 font-mono text-[8.5px] tracking-[0.18em] text-white/85 uppercase">
                          Photo placeholder
                        </span>
                      </div>

                      {/* Back Face: Crisp pure white surface with readable dark bio */}
                      <div className="absolute inset-0 flex flex-col justify-between overflow-hidden bg-[#FFFFFF] p-6 text-[#0A0A0A] shadow-[0_24px_60px_rgba(0,0,0,0.45)] [backface-visibility:hidden] [transform:rotateY(180deg)] [-webkit-backface-visibility:hidden]">
                        <div>
                          <p className="font-mono text-[9.5px] font-semibold tracking-[0.2em] text-[#5C6068] uppercase">
                            {card.entity}
                          </p>
                          <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.025em] text-[#050505]">
                            {card.name}
                          </h3>
                          <p className="mt-0.5 font-mono text-[9.5px] tracking-[0.14em] text-[#5C6068] uppercase">
                            {card.designation}
                          </p>
                          <p className="mt-4 text-[12.5px] leading-relaxed text-[#22252B]">
                            {card.about}
                          </p>
                        </div>

                        <div className="border-t border-[#0A0A0A]/15 pt-3">
                          <ul className="space-y-1 text-[11px] text-[#353942]">
                            {card.responsibilities.map((item) => (
                              <li key={item}>— {item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Caption beneath portrait */}
                  <div className="mt-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 group-focus-visible:translate-x-1">
                    <div className="mb-3 h-[1px] w-full overflow-hidden bg-white/12">
                      <div className="h-full w-0 bg-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:w-full group-focus-visible:w-full" />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-[10px] tracking-[0.2em] text-[#A8ADB6] uppercase transition-colors duration-300 group-hover:text-white">
                        {card.entity}
                      </p>
                      <span
                        aria-hidden="true"
                        className="font-mono text-[10px] text-white/0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white/80"
                      >
                        ↗
                      </span>
                    </div>
                    <h2 className="mt-1 font-display text-[19px] font-semibold tracking-[-0.02em] text-white transition-colors duration-300">
                      {card.name}
                    </h2>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-[#C2C6CE] transition-colors duration-300 group-hover:text-white/90">
                      {card.focus}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Band 2: Crisp White Individual Leadership Profiles Strip ────────── */}
      <section
        id="people-profiles"
        className="w-full bg-[#F4F4F2] py-8 text-[#0A0A0A] sm:py-9"
      >
        <div className="aintrix-container flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-8">
            <h2 className="pp-profiles-reveal shrink-0 font-display text-[clamp(1.35rem,2.1vw,1.8rem)] font-semibold tracking-[-0.025em] text-[#050505]">
              Individual leadership profiles
            </h2>
            <p className="pp-profiles-reveal max-w-[60ch] text-[12.5px] leading-relaxed text-[#353840] lg:border-l lg:border-[#0A0A0A]/22 lg:pl-8">
              Verified profiles will be published once approved by AINTRIX leadership. Each profile will include: {PEOPLE_CONTENT.profileFields.join(', ').toLowerCase()}.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="pp-profiles-reveal shrink-0 cursor-pointer bg-[#050505] px-6 py-3 font-mono text-[10px] font-medium tracking-[0.2em] text-white uppercase transition-colors hover:bg-[#23252A]"
          >
            {PEOPLE_CONTENT.cta} →
          </button>
        </div>
      </section>
    </div>
  )
}
