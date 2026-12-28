import { useEffect, useRef } from 'react'
import {
  createBuildingTimeline,
  createInitialBuildingProgress,
  type BuildingAnimationProgress,
} from '@/animations/buildingTimeline'
import { AintrixBuilding } from '@/components/scene/AintrixBuilding'
import { ArchitecturalLighting } from '@/components/scene/ArchitecturalLighting'
import { AtmosphericSky } from '@/components/scene/AtmosphericSky'
import { BuildingFoundation } from '@/components/scene/BuildingFoundation'
import { CameraController } from '@/components/scene/CameraController'
import { DigitalGround } from '@/components/scene/DigitalGround'
import { Landscape } from '@/components/scene/Landscape'
import { ReflectiveWater } from '@/components/scene/ReflectiveWater'
import { SceneCanvas } from '@/components/scene/SceneCanvas'
import { RENDERER_CONFIG } from '@/components/scene/sceneConfig'
import { useInView } from '@/hooks/useInView'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export interface MainSceneProps {
  active: boolean
  embedMode?: boolean
  ecosystemProgress?: number
}

/**
 * Phase 3 main 3D architectural monument environment.
 * Supports full standalone mode or embedded hero mode inside the landing story.
 */
export function MainScene({ active, embedMode = false }: MainSceneProps) {
  const prefersReducedMotion = useReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const inView = useInView(containerRef)
  const progressRef = useRef<BuildingAnimationProgress>(createInitialBuildingProgress())
  const scrollProgressRef = useRef<number>(0)

  useEffect(() => {
    if (!active) {
      return
    }

    const { revert } = createBuildingTimeline(progressRef.current, {
      reducedMotion: prefersReducedMotion,
    })

    return () => {
      revert()
    }
  }, [active, prefersReducedMotion])

  useEffect(() => {
    const handleScroll = () => {
      const container = containerRef.current
      if (!container) return
      const rect = container.getBoundingClientRect()
      const maxScroll = Math.max(container.offsetHeight - window.innerHeight, 1)
      const scrolled = Math.min(Math.max(-rect.top / maxScroll, 0), 1)
      scrollProgressRef.current = scrolled
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const canvasNode = (
    <SceneCanvas
      shadows
      dpr={RENDERER_CONFIG.dpr}
      frameloop={!active || !inView || prefersReducedMotion ? 'demand' : 'always'}
      gl={{
        toneMapping: RENDERER_CONFIG.toneMapping,
        toneMappingExposure: RENDERER_CONFIG.toneMappingExposure,
      }}
      camera={{ fov: 48, near: 0.5, far: 250, position: [27.0, 4.2, 35.0] }}
      fallback={<div className="h-full w-full bg-[#050505]" />}
    >
      <color attach="background" args={[RENDERER_CONFIG.backgroundColor]} />
      <fog
        attach="fog"
        args={[
          RENDERER_CONFIG.fog.color,
          RENDERER_CONFIG.fog.near,
          RENDERER_CONFIG.fog.far,
        ]}
      />

      <AtmosphericSky progressRef={progressRef} />
      <CameraController
        active={active}
        embedMode={embedMode}
        progressRef={progressRef}
        scrollProgressRef={scrollProgressRef}
      />
      <ArchitecturalLighting progressRef={progressRef} />

      <DigitalGround progressRef={progressRef} />
      <BuildingFoundation progressRef={progressRef} />
      <AintrixBuilding progressRef={progressRef} />
      <ReflectiveWater progressRef={progressRef} />
      <Landscape progressRef={progressRef} />
    </SceneCanvas>
  )

  if (embedMode) {
    return (
      <div
        ref={containerRef}
        aria-label="AINTRIX architectural monument"
        className="relative h-full w-full overflow-hidden bg-[#050505]"
      >
        {canvasNode}
      </div>
    )
  }

  return (
    <section
      ref={containerRef}
      aria-label="AINTRIX architectural monument"
      className="relative h-[200dvh] w-full bg-[#050505]"
    >
      <div className="sticky top-0 h-dvh w-full overflow-hidden bg-[#050505]">
        {canvasNode}
      </div>
    </section>
  )
}

export default MainScene
