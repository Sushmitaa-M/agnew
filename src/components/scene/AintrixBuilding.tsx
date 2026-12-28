import type { BuildingAnimationProgress } from '@/animations/buildingTimeline'
import { BuildingFacade } from '@/components/scene/BuildingFacade'
import { BuildingStructure } from '@/components/scene/BuildingStructure'
import { GlassArchitecture } from '@/components/scene/GlassArchitecture'

interface AintrixBuildingProps {
  progressRef: React.RefObject<BuildingAnimationProgress>
}

/**
 * Root architectural monument group assembling the modular structure,
 * main AINTRIX facade, and illuminated glass curtain walls.
 */
export function AintrixBuilding({ progressRef }: AintrixBuildingProps) {
  return (
    <group name="AintrixBuilding">
      <BuildingStructure progressRef={progressRef} />
      <BuildingFacade progressRef={progressRef} />
      <GlassArchitecture progressRef={progressRef} />
    </group>
  )
}
