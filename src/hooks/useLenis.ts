import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import { getGsap } from '@/animations/gsap'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export interface UseLenisOptions {
  /** Pause Lenis while a blocking overlay (e.g. splash screen) is active. */
  enabled?: boolean
  /** Reset scroll immediately to top whenever this key (e.g. route) changes. */
  resetKey?: string
}

/**
 * Integrates Lenis smooth scrolling with GSAP ScrollTrigger on a single RAF
 * loop (`gsap.ticker`) so pins, scrubs, and wheel inertia stay perfectly synced.
 */
export function useLenis({ enabled = true, resetKey }: UseLenisOptions = {}) {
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

  // Force Lenis & native scroll cleanly to top after every route change
  useEffect(() => {
    if (resetKey === undefined) return
    const { ScrollTrigger } = getGsap()
    const reset = () => {
      const lenis = lenisRef.current
      if (lenis) {
        lenis.scrollTo(0, { immediate: true, force: true })
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
      ScrollTrigger.refresh()
    }
    reset()
    const raf = requestAnimationFrame(reset)
    return () => cancelAnimationFrame(raf)
  }, [resetKey])

  return lenisRef
}
