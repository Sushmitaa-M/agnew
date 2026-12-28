import { getGsap } from './gsap'

export function connectLanding(root: HTMLElement) {
  const { gsap } = getGsap()
  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const timeline = (selector: string) => gsap.timeline({
      scrollTrigger: { trigger: root.querySelector(selector), start: 'top 96%', end: 'center 59%',
        scrub: 0.16, invalidateOnRefresh: true, fastScrollEnd: true },
      defaults: { ease: 'sine.inOut' }
    })
    const team = root.querySelectorAll('.ax-roles button')
    const compact = () => innerWidth <= 850
    timeline('.ax-roles').from(team, { rotationY: (i: number) => (1 - i) * 42,
      z: -200, xPercent: (i: number) => compact() ? 0 : (1 - i) * 45, stagger: 0.09 })
  })
  return () => media.revert()
}
