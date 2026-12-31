import { useLayoutEffect, useRef } from 'react'
import { getGsap } from '@/animations/gsap'
import { ContactCard } from '@/components/forms/ContactCard'
import type { AppRoute } from '@/data/aintrixData'
import { CONTACT_CONTENT } from '@/data/subpageContent'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface ContactExperienceProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

/**
 * Scroll-driven 3D architectural card flip for the `/contact` page.
 *
 * Desktop (no-preference): Pins the two-column composition while keeping the
 * left copy stationary. On the right (exact same container with perspective):
 *   0–12%   Architectural interior image faces forward cleanly.
 *   12–78%  The entire card flips smoothly 180° (`rotateY`) in 3D space with
 *           a subtle depth arc, revealing the crisp white contact form on the back.
 *   60–90%  Form heading, inputs, consent & CTA gently settle into place.
 *   90–100% Interactive form rests cleanly; pin releases naturally into footer.
 *
 * Mobile & reduced-motion: Clean static stacked layout with zero pinning traps.
 */
export function ContactExperience({ onNavigate }: ContactExperienceProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const flipperRef = useRef<HTMLDivElement>(null)
  const frontRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLDivElement>(null)
  const formWrapRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const pinEndScrollRef = useRef<number | null>(null)

  useLayoutEffect(() => {
    const section = sectionRef.current
    const flipper = flipperRef.current
    const front = frontRef.current
    const back = backRef.current
    const formWrap = formWrapRef.current
    if (!section || !flipper || !front || !back || !formWrap || reducedMotion) return

    const { gsap, ScrollTrigger } = getGsap()
    const mm = gsap.matchMedia()

    mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
      const revealItems = Array.from(
        formWrap.querySelectorAll<HTMLElement>('[data-contact-reveal]'),
      )

      // Initial GPU 3D states: front image visible, back form rotated 180°
      gsap.set(flipper, { rotateY: 0, z: 0, scale: 1 })
      gsap.set(front, { pointerEvents: 'auto' })
      gsap.set(back, { pointerEvents: 'none' })
      gsap.set(revealItems, { y: 10, opacity: 0 })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * 0.65)}`,
          pin: true,
          scrub: 0.4,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const flipped = self.progress >= 0.42
            front.style.pointerEvents = flipped ? 'none' : 'auto'
            back.style.pointerEvents = flipped ? 'auto' : 'none'
            pinEndScrollRef.current = self.end
          },
          onRefresh: (self) => {
            pinEndScrollRef.current = self.end
          },
        },
      })

      // 0–0.05: Minimal settle before crisp flip
      tl.to({}, { duration: 0.05 }, 0)

      // 0.05–0.72: Crisp, sharp 180° horizontal 3D flip
      tl.to(
        flipper,
        {
          rotateY: 180,
          duration: 0.67,
          ease: 'power3.inOut',
        },
        0.05,
      )

      // Subtle architectural depth pullback at mid-flip so corners stay crisp
      tl.to(
        flipper,
        {
          scale: 0.95,
          z: -36,
          duration: 0.335,
          ease: 'sine.out',
        },
        0.05,
      )
      tl.to(
        flipper,
        {
          scale: 1,
          z: 0,
          duration: 0.335,
          ease: 'sine.inOut',
        },
        0.385,
      )

      // 0.42–0.78: Crisp form arrival right as the back face clears center
      tl.to(
        revealItems,
        {
          y: 0,
          opacity: 1,
          duration: 0.16,
          stagger: 0.02,
          ease: 'power2.out',
        },
        0.42,
      )

      // 0.78–1.0: Short crisp hold before releasing into the footer
      tl.to({}, { duration: 0.22 }, 0.78)

      const raf = requestAnimationFrame(() => ScrollTrigger.refresh())

      return () => {
        cancelAnimationFrame(raf)
        pinEndScrollRef.current = null
      }
    })

    return () => {
      mm.revert()
    }
  }, [reducedMotion])

  // Keyboard accessibility: tabbing into a form input smoothly reveals the back face
  const handleFormFocus = () => {
    const targetEnd = pinEndScrollRef.current
    if (targetEnd !== null && window.scrollY < targetEnd - 8) {
      window.scrollTo({ top: targetEnd, behavior: 'smooth' })
    }
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Contact AINTRIX"
      className="relative flex min-h-dvh w-full items-center bg-[#050505] pt-24 pb-16 lg:pt-20 lg:pb-12"
    >
      <div className="aintrix-container w-full">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* LEFT (~40%): Stationary editorial copy */}
          <div className="lg:col-span-5 lg:pr-6">
            <p className="font-mono text-[11px] tracking-[0.24em] text-[#B8BCC4] uppercase">
              Contact
            </p>
            <h1 className="mt-6 font-display text-[clamp(2.8rem,4.6vw,4.35rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-white">
              Start a
              <br />
              conversation.
            </h1>
            <p className="mt-6 max-w-[36ch] text-[15px] leading-relaxed text-[#D2D4D8]">
              {CONTACT_CONTENT.intro}
            </p>

            {/* Dummy contact details (replace with verified details before launch) */}
            <dl className="mt-8 space-y-3 border-t border-white/12 pt-6 text-[13.5px]">
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-4">
                <dt className="w-20 shrink-0 font-mono text-[10px] tracking-[0.2em] text-[#9A9FA8] uppercase">
                  Email
                </dt>
                <dd className="text-[#E6E8EC]">hello@aintrix.example</dd>
              </div>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-4">
                <dt className="w-20 shrink-0 font-mono text-[10px] tracking-[0.2em] text-[#9A9FA8] uppercase">
                  Phone
                </dt>
                <dd className="text-[#E6E8EC]">+91 80 4000 0192</dd>
              </div>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-4">
                <dt className="w-20 shrink-0 font-mono text-[10px] tracking-[0.2em] text-[#9A9FA8] uppercase">
                  Location
                </dt>
                <dd className="text-[#E6E8EC]">Bengaluru, Karnataka, India</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => onNavigate('/', 'hero')}
              className="mt-8 inline-flex cursor-pointer items-center gap-2 border-b border-white/45 pb-1.5 text-[13px] text-[#E6E8EC] transition-colors hover:border-white hover:text-white"
            >
              <span>Return to monument story</span>
              <span aria-hidden="true">↗</span>
            </button>

            <div className="mt-10 border-t border-white/15 pt-7">
              <p className="font-mono text-[11px] tracking-[0.22em] text-[#D7D7D7] uppercase">
                {CONTACT_CONTENT.legalName}
              </p>
            </div>
          </div>

          {/* RIGHT (~60%): 3D Flip Stage — Architectural Image (front) ↔ White Contact Form (back) */}
          <div className="lg:col-span-7">
            {/* Mobile / reduced-motion static banner above interactive form */}
            <div className="mb-6 aspect-[16/10] overflow-hidden rounded-[6px] bg-[#0D0D0F] lg:hidden">
              <img
                src="/assets/contact/interior.jpg"
                alt="Minimalist concrete and glass architectural interior"
                className="h-full w-full object-cover grayscale"
              />
            </div>

            {reducedMotion ? (
              <div className="overflow-hidden rounded-[6px]">
                <ContactCard />
              </div>
            ) : (
              <div
                onFocusCapture={handleFormFocus}
                className="relative"
                style={{ perspective: '1600px' }}
              >
                <div
                  ref={flipperRef}
                  className="relative w-full will-change-transform"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Back face (drives natural container height): crisp white Contact Form */}
                  <div
                    ref={backRef}
                    className="relative z-10 w-full rounded-[6px] lg:[backface-visibility:hidden] lg:[transform:rotateY(180deg)]"
                  >
                    <div ref={formWrapRef} className="h-full w-full">
                      <ContactCard />
                    </div>
                  </div>

                  {/* Front face: full monochrome architectural interior image */}
                  <div
                    ref={frontRef}
                    aria-hidden="true"
                    className="absolute inset-0 z-20 hidden overflow-hidden rounded-[6px] bg-[#0A0A0B] lg:block"
                    style={{
                      transform: 'rotateY(0deg)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                  >
                    <img
                      src="/assets/contact/interior.jpg"
                      alt=""
                      className="h-full w-full object-cover grayscale contrast-[1.06]"
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(5,5,5,0.10) 0%, rgba(5,5,5,0.0) 42%, rgba(5,5,5,0.28) 100%)',
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
