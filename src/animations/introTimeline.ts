import { getGsap } from '@/animations/gsap'

export interface IntroTimelineElements {
  root: HTMLElement
  flashCore: HTMLElement
  flashBloom: HTMLElement
  wordmarkGroup: HTMLElement
  letters: HTMLElement[]
  focusLetter: HTMLElement
  focusGlow: HTMLElement
  portalLight: HTMLElement
}

export interface IntroTimelineOptions {
  reducedMotion: boolean
  onComplete: () => void
}

/**
 * Computes the transform-origin of `wordmarkGroup` so uniform scaling
 * pivots around the exact center of `focusLetter` ('T'), plus the translation
 * needed to align `focusLetter` with the viewport center.
 */
function getWordmarkPivotAndOffset(
  wordmarkGroup: HTMLElement,
  focusLetter: HTMLElement,
): { originX: number; originY: number; offsetX: number; offsetY: number } {
  const groupRect = wordmarkGroup.getBoundingClientRect()
  const letterRect = focusLetter.getBoundingClientRect()

  const letterCenterX = letterRect.left + letterRect.width / 2
  const letterCenterY = letterRect.top + letterRect.height / 2

  return {
    originX: letterCenterX - groupRect.left,
    originY: letterCenterY - groupRect.top,
    offsetX: window.innerWidth / 2 - letterCenterX,
    offsetY: window.innerHeight / 2 - letterCenterY,
  }
}

/**
 * Builds the GSAP master timeline for the AINTRIX cinematic intro:
 * Black screen -> Flash -> Letter-by-letter reveal -> Hold ->
 * Uniform full-wordmark zoom anchored at T -> Smooth transition to dark scene.
 */
export function createIntroTimeline(
  elements: IntroTimelineElements,
  options: IntroTimelineOptions,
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
      gsap.set(elements.letters, { opacity: 1, y: 0 })
      gsap.set(elements.wordmarkGroup, { opacity: 0 })

      tl.to(elements.wordmarkGroup, {
        opacity: 1,
        duration: 0.65,
        ease: 'power2.out',
      })
        .to({}, { duration: 0.75 })
        .to(elements.root, {
          opacity: 0,
          duration: 0.65,
          ease: 'power2.inOut',
        })

      return
    }

    const { originX, originY, offsetX, offsetY } = getWordmarkPivotAndOffset(
      elements.wordmarkGroup,
      elements.focusLetter,
    )

    // Initial state: Frame 01 Black Screen
    gsap.set([elements.flashCore, elements.flashBloom], { opacity: 0 })
    gsap.set(elements.letters, { opacity: 0, y: 12 })
    gsap.set(elements.wordmarkGroup, {
      scale: 1,
      x: 0,
      y: 0,
      transformOrigin: `${originX}px ${originY}px`,
    })
    gsap.set(elements.focusGlow, { opacity: 0, scale: 0.75 })
    gsap.set(elements.portalLight, { opacity: 0, scale: 0.45 })

    // Frame 01 -> Frame 02: Black Screen into Cinematic Exposure Flash
    tl.to({}, { duration: 0.42 })
      .to(
        elements.flashBloom,
        {
          opacity: 0.55,
          duration: 0.09,
          ease: 'power4.in',
        },
        'flash',
      )
      .to(
        elements.flashCore,
        {
          opacity: 0.68,
          duration: 0.08,
          ease: 'power4.in',
        },
        'flash',
      )
      .to(
        elements.flashCore,
        {
          opacity: 0,
          duration: 0.72,
          ease: 'power3.out',
        },
        'flash+=0.08',
      )
      .to(
        elements.flashBloom,
        {
          opacity: 0,
          duration: 0.95,
          ease: 'power2.out',
        },
        'flash+=0.1',
      )

      // Frame 03: AINTRIX Letter-by-Letter Reveal
      .to(
        elements.letters,
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.13,
          ease: 'power3.out',
        },
        'flash+=0.48',
      )

      // Hold complete wordmark in center and let it settle before zoom
      .to({}, { duration: 0.65 })

      // Frame 04/05: Full Wordmark Uniform Zoom anchored at center of T
      .addLabel('zoom')
      .to(
        elements.focusGlow,
        {
          opacity: 0.75,
          scale: 1.25,
          duration: 0.9,
          ease: 'power2.out',
        },
        'zoom',
      )
      // Align T to viewport center smoothly as the uniform zoom begins
      .to(
        elements.wordmarkGroup,
        {
          x: offsetX,
          y: offsetY,
          duration: 0.9,
          ease: 'power2.inOut',
        },
        'zoom',
      )
      // Scale the entire AINTRIX wordmark uniformly around T's center
      .to(
        elements.wordmarkGroup,
        {
          scale: 28,
          duration: 2.25,
          ease: 'power3.in',
        },
        'zoom+=0.1',
      )
      // Subtle white portal light as camera passes through the wordmark
      .to(
        elements.focusGlow,
        {
          opacity: 0,
          scale: 3.5,
          duration: 1.0,
          ease: 'power2.in',
        },
        'zoom+=1.2',
      )
      .to(
        elements.portalLight,
        {
          opacity: 0.78,
          scale: 3.4,
          duration: 0.75,
          ease: 'power2.in',
        },
        'zoom+=1.55',
      )
      // Smoothly reveal the Phase 3 dark architectural environment
      .to(
        elements.root,
        {
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
        },
        'zoom+=1.95',
      )
  }, elements.root)

  return {
    timeline,
    revert: () => ctx.revert(),
  }
}
