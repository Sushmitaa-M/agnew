import { getGsap } from '@/animations/gsap'

export interface BuildingAnimationProgress {
  /** Frame 01: Digital ground waves & particles (0 -> 1) */
  ground: number
  /** Frame 02: Architectural footprint outlines (0 -> 1) */
  foundation: number
  /** Frame 03: Central tower & wings vertical emergence (0 -> 1) */
  structure: number
  /** Frame 04: Main facade, signage, glass illumination, water & landscape (0 -> 1) */
  completion: number
  /** Frame 05: Final monument camera approach (0 -> 1) */
  cameraApproach: number
  /** Overall scene fade-in from Phase 2 handoff */
  sceneReveal: number
}

export function createInitialBuildingProgress(): BuildingAnimationProgress {
  return {
    ground: 0,
    foundation: 0,
    structure: 0,
    completion: 0,
    cameraApproach: 0,
    sceneReveal: 0,
  }
}

/**
 * Drives the 5-frame AINTRIX monument emergence by mutating a shared
 * progress object via GSAP, allowing Three.js `useFrame` to animate at 60fps
 * without triggering React re-renders.
 */
export function createBuildingTimeline(
  progress: BuildingAnimationProgress,
  options: {
    reducedMotion: boolean
    onComplete?: () => void
  },
): { timeline: gsap.core.Timeline; revert: () => void } {
  const { gsap } = getGsap()
  const { reducedMotion, onComplete } = options

  let timeline!: gsap.core.Timeline

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete,
    })
    timeline = tl

    if (reducedMotion) {
      progress.sceneReveal = 1
      progress.ground = 1
      progress.foundation = 0
      progress.structure = 1
      progress.completion = 1
      progress.cameraApproach = 1
      tl.to({}, { duration: 0.05 })
      return
    }

    // Frame 01: Empty Digital Ground & Light Waves
    tl.to(progress, {
      sceneReveal: 1,
      ground: 1,
      duration: 1.25,
      ease: 'power2.out',
    })
      // Frame 02: Architectural Footprint Outlines
      .to(
        progress,
        {
          foundation: 1,
          duration: 1.1,
          ease: 'power2.inOut',
        },
        '-=0.35',
      )
      // Frame 03: Structural Emergence (Tower, Wings, Cantilevers)
      .to(
        progress,
        {
          structure: 1,
          duration: 2.35,
          ease: 'power3.out',
        },
        '-=0.25',
      )
      // Frame 04: Architectural Completion (Facade, AINTRIX Signage, Glass, Water, Trees)
      .to(
        progress,
        {
          completion: 1,
          duration: 1.6,
          ease: 'power2.out',
        },
        '-=0.95',
      )
      // Fade down wireframe foundation once solid structure & facade are complete
      .to(
        progress,
        {
          foundation: 0.08,
          duration: 1.1,
          ease: 'power2.out',
        },
        '-=1.0',
      )
      // Frame 05: Final Monument Camera Reveal
      .to(
        progress,
        {
          cameraApproach: 1,
          duration: 2.0,
          ease: 'power2.inOut',
        },
        '-=1.35',
      )
  })

  return {
    timeline,
    revert: () => ctx.revert(),
  }
}
