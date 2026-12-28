import { useEffect, useState, type RefObject } from 'react'

/**
 * Tracks whether a DOM element is currently intersecting the viewport.
 */
export function useInView(
  ref: RefObject<HTMLElement | null>,
  rootMargin = '200px 0px',
  initialInView = true,
): boolean {
  const [inView, setInView] = useState(initialInView)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) {
          setInView(entry.isIntersecting)
        }
      },
      { rootMargin },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, rootMargin])

  return inView
}
