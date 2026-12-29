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
    // Horizon subtle pullback as the white sheet rises into view
    gsap.fromTo(
      horizonEl,
      { scale: 1.14, opacity: 0.25 },
      {
        scale: 1,
        opacity: 0.92,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top bottom',
          end: 'top 15%',
          scrub: 0.7,
        },
      },
    )

    // Switch navbar to light/white theme as the white Closing sheet rises beneath it
    const root = document.documentElement
    const setLightNav = (active: boolean) => {
      if (active) {
        root.dataset.closingLightNav = 'true'
      } else {
        delete root.dataset.closingLightNav
      }
    }

    const { ScrollTrigger } = getGsap()
    const navTrigger = ScrollTrigger.create({
      trigger: sectionEl,
      start: 'top 72px',
      end: 'bottom 72px',
      onEnter: () => setLightNav(true),
      onEnterBack: () => setLightNav(true),
      onLeave: () => setLightNav(false),
      onLeaveBack: () => setLightNav(false),
    })

    // Also sync immediately on mount/refresh in case page loads inside the section
    const syncInitial = () => {
      const rect = sectionEl.getBoundingClientRect()
      setLightNav(rect.top <= 72 && rect.bottom > 72)
    }
    syncInitial()

    // Staggered rise-in reveal for supporting label, headline, and CTAs
    const items = sectionEl.querySelectorAll('.closing-rise-item')
    if (items.length) {
      gsap.fromTo(
        items,
        { y: 48, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionEl,
            start: 'top 86%',
            end: 'top 28%',
            scrub: 0.65,
          },
        },
      )
    }

    return () => {
      navTrigger.kill()
      setLightNav(false)
    }
  }, sectionEl)

  return () => {
    delete document.documentElement.dataset.closingLightNav
    ctx.revert()
  }
}
