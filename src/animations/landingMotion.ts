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
    const companies = root.querySelectorAll('.ax-companies button')
    const studio = root.querySelectorAll('.ax-paths button')
    const team = root.querySelectorAll('.ax-roles button')
    const compact = () => innerWidth <= 850
    timeline('.ax-companies')
      .fromTo(companies, {
        yPercent: (i: number) => (1 - i) * 85, z: (i: number) => -350 - 120 * i,
        rotationY: -36, rotationZ: (i: number) => (i - 1) * 7
      }, { yPercent: (i: number) => (1 - i) * 55, z: -250, rotationY: -24, duration: 0.2 })
      .to(companies, { yPercent: (i: number) => (1 - i) * 22, rotationY: 12, z: -160, duration: 0.25 })
      .to(companies, { rotationY: 0, rotationZ: 0, yPercent: 0, stagger: 0.04, duration: 0.22 })
      .to(companies, { z: 0, stagger: 0.05, duration: 0.15 })
    timeline('.ax-paths')
      .fromTo(studio, { xPercent: (i: number) => (i % 2 ? -42 : 42),
        yPercent: (i: number) => (i < 2 ? 44 : -44), rotationX: 55, rotationZ: -22, z: -340 },
      { rotationZ: -10, z: -250, duration: 0.2 })
      .to(studio, { xPercent: (i: number) => i % 2 ? 6 : -6, rotationX: 32, duration: 0.25 })
      .to(studio, { yPercent: 0, xPercent: 0, rotationZ: 0, rotationX: 0, duration: 0.3 })
      .to(studio, { z: 0, stagger: 0.03, duration: 0.16 })
    timeline('.ax-roles').from(team, { rotationY: (i: number) => (1 - i) * 42,
      z: -200, xPercent: (i: number) => compact() ? 0 : (1 - i) * 45, stagger: 0.09 })
    timeline('.ax-partners').from(root.querySelector('.ax-partners img'), { scale: 1.18, yPercent: -6 })
  })
  return () => media.revert()
}
