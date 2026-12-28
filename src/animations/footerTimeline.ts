import { getGsap } from '@/animations/gsap'

/**
 * Scroll-driven horizon pullback & architectural rule reveal for Closing & Footer.
 */
export function createClosingTimeline(
  sectionEl: HTMLElement,
  horizonEl: HTMLElement,
  reducedMotion: boolean,
): () => void {
  if (reducedMotion) return () => undefined

  const { gsap } = getGsap()
  const ctx = gsap.context(() => {
    gsap.fromTo(
      horizonEl,
      { scale: 1.12, opacity: 0.35 },
      {
        scale: 1,
        opacity: 0.9,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: 0.7,
        },
      },
    )
  }, sectionEl)

  return () => ctx.revert()
}
