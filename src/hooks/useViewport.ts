import { useEffect, useState } from 'react'

export interface ViewportState {
  width: number
  height: number
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
}

function readViewport(): ViewportState {
  if (typeof window === 'undefined') {
    return {
      width: 1440,
      height: 900,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    }
  }

  const width = window.innerWidth
  const height = window.innerHeight

  return {
    width,
    height,
    isMobile: width < 768,
    isTablet: width >= 768 && width < 1024,
    isDesktop: width >= 1024,
  }
}

/**
 * Tracks responsive viewport dimensions with requestAnimationFrame throttling.
 */
export function useViewport(): ViewportState {
  const [viewport, setViewport] = useState<ViewportState>(readViewport)

  useEffect(() => {
    let frameId: number | null = null

    const handleResize = () => {
      if (frameId !== null) {
        return
      }
      frameId = window.requestAnimationFrame(() => {
        frameId = null
        setViewport(readViewport())
      })
    }

    window.addEventListener('resize', handleResize, { passive: true })
    return () => {
      window.removeEventListener('resize', handleResize)
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId)
      }
    }
  }, [])

  return viewport
}
