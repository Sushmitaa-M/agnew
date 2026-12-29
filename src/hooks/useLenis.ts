import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import { getGsap } from '@/animations/gsap'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export interface UseLenisOptions {
  /** Pause Lenis while a blocking overlay (e.g. splash screen) is active. */
  enabled?: boolean
}

/**
 * Integrates Lenis smooth scrolling with GSAP ScrollTrigger on a single RAF
 * loop (`gsap.ticker`) so pins, scrubs, and wheel inertia stay perfectly synced.
 */
export function useLenis({ enabled = true }: UseLenisOptions = {}) {
  const prefersReducedMotion = useReducedMotion()
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return

    const { gsap, ScrollTrigger } = getGsap()

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      touchMultiplier: 1.4,
      autoRaf: false,
      // Let inner scrollable panels (Industry Brief, dialogs) scroll natively
      prevent: (node) =>
        Boolean(node.closest?.('.cb-scroller, [role="dialog"], [data-lenis-prevent]')),
    })

    lenisRef.current = lenis

    const handleScroll = () => {
      ScrollTrigger.update()
    }
    lenis.on('scroll', handleScroll)

    const onTick = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(onTick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(onTick)
      lenis.off('scroll', handleScroll)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [prefersReducedMotion])

  useEffect(() => {
    const lenis = lenisRef.current
    if (!lenis) return
    if (enabled) {
      lenis.start()
    } else {
      lenis.stop()
    }
  }, [enabled])

  return lenisRef
}
