import { useRef } from 'react'
import type { RefObject } from 'react'
import { HeroFrameSequence } from '@/components/hero/HeroFrameSequence'

export interface BuildingEmergenceProps {
  active: boolean
  progressRef?: RefObject<number>
  ecosystemProgress?: number
}

/**
 * Hosts the Full-HD architectural monument emergence frame sequence
 * inside the landing hero stage.
 */
export function BuildingEmergence({
  active,
  progressRef,
}: BuildingEmergenceProps) {
  const defaultProgressRef = useRef(0)

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#050505]">
      <HeroFrameSequence
        active={active}
        progressRef={progressRef ?? defaultProgressRef}
      />
    </div>
  )
}
