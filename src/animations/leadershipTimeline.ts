import { getGsap } from '@/animations/gsap'

/**
 * Jesper Landberg-inspired depth & clip-mask reveal for the Founding Team cards.
 * Reverses cleanly on backward scroll.
 */
export function createLeadershipTimeline(
  sectionEl: HTMLElement,
  reducedMotion: boolean,
): () => void {
  if (reducedMotion) return () => undefined

  const { gsap } = getGsap()
  const ctx = gsap.context(() => {
    const cards = sectionEl.querySelectorAll<HTMLElement>('[data-team-card]')
    if (cards.length === 0) return

    gsap.fromTo(
      cards,
      {
        y: 55,
        opacity: 0,
        clipPath: 'inset(18% 0% 0% 0%)',
      },
      {
        y: 0,
        opacity: 1,
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.0,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top 78%',
          end: 'top 30%',
          toggleActions: 'play none none reverse',
        },
      },
    )
  }, sectionEl)

  return () => ctx.revert()
}
