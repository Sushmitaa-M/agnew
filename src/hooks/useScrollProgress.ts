import { useEffect, useState, type RefObject } from 'react'

/**
 * Tracks normalized scroll progress [0..1] through a target element
 * using requestAnimationFrame for smooth scroll-linked UI reactions.
 */
export function useScrollProgress(targetRef: RefObject<HTMLElement | null>): number {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let rafId: number | null = null

    const update = () => {
      rafId = null
      const el = targetRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const scrollable = Math.max(el.offsetHeight - window.innerHeight, 1)
      const next = Math.min(Math.max(-rect.top / scrollable, 0), 1)
      setProgress((prev) => (Math.abs(prev - next) > 0.002 ? next : prev))
    }

    const onScroll = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
      }
    }
  }, [targetRef])

  return progress
}
