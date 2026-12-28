import type { RefObject } from 'react'
import { ScrollFrameSequence } from '@/components/common/ScrollFrameSequence'

const HERO_FRAME_COUNT = 120

function getHeroFrameUrl(frameIndex: number): string {
  const clamped = Math.max(0, Math.min(HERO_FRAME_COUNT - 1, Math.round(frameIndex)))
  const frameNum = String(clamped + 1).padStart(3, '0')
  return `${import.meta.env.BASE_URL}assets/hero-frames/frame-${frameNum}.webp`
}

export interface HeroFrameSequenceProps {
  active: boolean
  progressRef: RefObject<number>
  onDampedProgress?: (progress: number) => void
}

/**
 * Full-HD architectural monument emergence sequence rendered inside the landing hero.
 */
export function HeroFrameSequence({
  active,
  progressRef,
  onDampedProgress,
}: HeroFrameSequenceProps) {
  return (
    <ScrollFrameSequence
      frameCount={HERO_FRAME_COUNT}
      getFrameUrl={getHeroFrameUrl}
      progressRef={progressRef}
      active={active}
      staticFrameIndex={HERO_FRAME_COUNT - 1}
      damping={14}
      maxConcurrentLoads={4}
      startDelayMs={0}
      posterAlt="AINTRIX architectural monument emergence"
      onDampedProgress={onDampedProgress}
    />
  )
}
