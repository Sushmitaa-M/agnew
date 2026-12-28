import { useCallback, useEffect, useMemo, useRef } from 'react'
import { createIntroTimeline } from '@/animations/introTimeline'
import { AintrixWordmark } from '@/components/intro/AintrixWordmark'
import {
  getFocusLetterIndex,
  INTRO_FOCUS_LETTER,
  INTRO_WORDMARK,
} from '@/components/intro/constants'
import { FlashEffect } from '@/components/intro/FlashEffect'
import { LetterFocus } from '@/components/intro/LetterFocus'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export interface IntroSequenceProps {
  onComplete: () => void
}

/**
 * Orchestrates the continuous AINTRIX cinematic intro sequence:
 * Black screen -> Flash -> Letter-by-letter reveal -> Hold ->
 * Full-wordmark uniform zoom anchored at T -> Smooth transition to dark scene.
 */
export function IntroSequence({ onComplete }: IntroSequenceProps) {
  const prefersReducedMotion = useReducedMotion()

  const rootRef = useRef<HTMLDivElement>(null)
  const flashCoreRef = useRef<HTMLDivElement>(null)
  const flashBloomRef = useRef<HTMLDivElement>(null)
  const wordmarkGroupRef = useRef<HTMLDivElement>(null)
  const letterRefs = useRef<(HTMLDivElement | null)[]>([])
  const focusGlowRef = useRef<HTMLDivElement>(null)
  const portalLightRef = useRef<HTMLDivElement>(null)

  const isCompletedRef = useRef(false)

  const focusIndex = useMemo(
    () => getFocusLetterIndex(INTRO_WORDMARK, INTRO_FOCUS_LETTER),
    [],
  )

  const setLetterRef = useCallback(
    (index: number) => (node: HTMLDivElement | null) => {
      letterRefs.current[index] = node
    },
    [],
  )

  const finishIntro = useCallback(() => {
    if (isCompletedRef.current) {
      return
    }
    isCompletedRef.current = true
    onComplete()
  }, [onComplete])

  useEffect(() => {
    const root = rootRef.current
    const flashCore = flashCoreRef.current
    const flashBloom = flashBloomRef.current
    const wordmarkGroup = wordmarkGroupRef.current
    const focusGlow = focusGlowRef.current
    const portalLight = portalLightRef.current

    const letters = letterRefs.current.filter(
      (el): el is HTMLDivElement => el !== null,
    )
    const focusLetter = letterRefs.current[focusIndex] ?? null

    if (
      !root ||
      !flashCore ||
      !flashBloom ||
      !wordmarkGroup ||
      !focusGlow ||
      !portalLight ||
      !focusLetter ||
      letters.length === 0
    ) {
      return
    }

    const { revert } = createIntroTimeline(
      {
        root,
        flashCore,
        flashBloom,
        wordmarkGroup,
        letters,
        focusLetter,
        focusGlow,
        portalLight,
      },
      {
        reducedMotion: prefersReducedMotion,
        onComplete: finishIntro,
      },
    )

    return () => {
      revert()
    }
  }, [finishIntro, focusIndex, prefersReducedMotion])

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label="AINTRIX brand introduction"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#050505] text-[#FFFFFF]"
    >
      {/* Subtle atmospheric vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(17,17,17,0.55) 0%, rgba(5,5,5,0.96) 72%, #050505 100%)',
        }}
      />

      <FlashEffect coreRef={flashCoreRef} bloomRef={flashBloomRef} />
      <LetterFocus glowRef={focusGlowRef} />

      <AintrixWordmark
        groupRef={wordmarkGroupRef}
        focusIndex={focusIndex}
        setLetterRef={setLetterRef}
      />

      {/* Subtle White Light Portal Wash for final transition */}
      <div
        ref={portalLightRef}
        aria-hidden="true"
        className="pointer-events-none absolute z-30 h-64 w-64 rounded-full opacity-0 will-change-transform sm:h-80 sm:w-80"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.38) 34%, rgba(255,255,255,0) 72%)',
        }}
      />
    </div>
  )
}
