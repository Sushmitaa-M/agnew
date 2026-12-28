import { getGsap } from '@/animations/gsap'

export interface EcosystemProgressState {
  /** Frame 01: Camera approaches the central architectural core (0 -> 1) */
  approach: number
  /** Frame 02: Monument divides horizontally into RYZEWORKS (left) & SHADOWS SPHERE (right) (0 -> 1) */
  division: number
  /** Frame 03: RYZEWORKS brushed silver Creative Infrastructure reveal (0 -> 1) */
  ryzeReveal: number
  /** Frame 04: SHADOWS SPHERE dark metallic Enterprise Systems reveal (0 -> 1) */
  shadowsReveal: number
  /** Frame 05: Camera pulls back to frame all 3 connected identities (0 -> 1) */
  pullback: number
}

export function createInitialEcosystemState(): EcosystemProgressState {
  return {
    approach: 0,
    division: 0,
    ryzeReveal: 0,
    shadowsReveal: 0,
    pullback: 0,
  }
}

/**
 * Scrubbed ScrollTrigger timeline driving the 3D physical transformation of the
 * AINTRIX monument into RYZEWORKS (left) and SHADOWS SPHERE (right).
 * Reverses deterministically when scrolling backwards.
 */
export function createEcosystemTransformationTimeline(
  triggerElement: HTMLElement,
  state: EcosystemProgressState,
  options: {
    reducedMotion: boolean
    onFrameUpdate?: (progress: number) => void
  },
): () => void {
  const { gsap } = getGsap()
  const { reducedMotion, onFrameUpdate } = options

  if (reducedMotion) {
    state.approach = 1
    state.division = 1
    state.ryzeReveal = 1
    state.shadowsReveal = 1
    state.pullback = 1
    onFrameUpdate?.(1)
    return () => undefined
  }

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: triggerElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.85,
        onUpdate: (self) => {
          onFrameUpdate?.(self.progress)
        },
      },
    })

    // Frame 01: Camera approach
    tl.to(state, {
      approach: 1,
      duration: 0.2,
      ease: 'power2.inOut',
    })
      // Frame 02: Coordinated physical building division
      .to(
        state,
        {
          division: 1,
          duration: 0.3,
          ease: 'power2.inOut',
        },
        0.18,
      )
      // Frame 03: RYZEWORKS reveal
      .to(
        state,
        {
          ryzeReveal: 1,
          duration: 0.22,
          ease: 'power2.out',
        },
        0.4,
      )
      // Frame 04: SHADOWS SPHERE reveal
      .to(
        state,
        {
          shadowsReveal: 1,
          duration: 0.22,
          ease: 'power2.out',
        },
        0.58,
      )
      // Frame 05: Camera pullback revealing complete 3-entity ecosystem
      .to(
        state,
        {
          pullback: 1,
          duration: 0.24,
          ease: 'power2.inOut',
        },
        0.76,
      )
  }, triggerElement)

  return () => ctx.revert()
}
