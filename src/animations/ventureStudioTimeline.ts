import { getGsap } from '@/animations/gsap'

/**
 * Scroll-triggered staggered vertical panel entrance for the 4 Venture Studio pathways.
 * Reverses cleanly on backward scroll.
 */
export function createVentureStudioTimeline(
  containerEl: HTMLElement,
  reducedMotion: boolean,
): () => void {
  if (reducedMotion) return () => undefined

  const { gsap } = getGsap()
  const ctx = gsap.context(() => {
    const panels = containerEl.querySelectorAll<HTMLElement>('[data-venture-panel]')
    if (panels.length === 0) return

    gsap.fromTo(
      panels,
      {
        y: 44,
        opacity: 0,
        clipPath: 'inset(12% 0% 0% 0%)',
      },
      {
        y: 0,
        opacity: 1,
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.9,
        stagger: 0.11,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: containerEl,
          start: 'top 80%',
          end: 'top 35%',
          toggleActions: 'play none none reverse',
        },
      },
    )
  }, containerEl)

  return () => ctx.revert()
}

/**
 * Masked architectural image reveal + subtle scroll parallax for Section 06.
 */
export function createInstitutionsTimeline(
  containerEl: HTMLElement,
  imageEl: HTMLElement,
  reducedMotion: boolean,
): () => void {
  if (reducedMotion) return () => undefined

  const { gsap } = getGsap()
  const ctx = gsap.context(() => {
    gsap.fromTo(
      imageEl,
      {
        clipPath: 'inset(16% 0% 16% 0%)',
        scale: 1.12,
      },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        scale: 1.0,
        ease: 'none',
        scrollTrigger: {
          trigger: containerEl,
          start: 'top 85%',
          end: 'center center',
          scrub: 0.7,
        },
      },
    )
  }, containerEl)

  return () => ctx.revert()
}
