import { Canvas, type CanvasProps } from '@react-three/fiber'
import type { ReactNode } from 'react'
import { LazyBoundary } from '@/components/common/LazyBoundary'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export interface SceneCanvasProps extends Omit<CanvasProps, 'children'> {
  children?: ReactNode
  fallback?: ReactNode
}

/**
 * Reusable React Three Fiber Canvas wrapper with performance defaults
 * and reduced-motion awareness.
 */
export function SceneCanvas({
  children,
  fallback = null,
  dpr = [1, 2],
  frameloop,
  gl,
  ...rest
}: SceneCanvasProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <LazyBoundary fallback={fallback}>
      <Canvas
        dpr={dpr}
        frameloop={frameloop ?? (prefersReducedMotion ? 'demand' : 'always')}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          ...gl,
        }}
        {...rest}
      >
        {children}
      </Canvas>
    </LazyBoundary>
  )
}
