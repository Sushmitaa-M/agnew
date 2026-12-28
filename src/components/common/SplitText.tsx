import { useEffect, useRef } from 'react'
import { getGsap } from '@/animations/gsap'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface SplitTextProps {
  text: string
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'
  className?: string
  immediate?: boolean
  delay?: number
  triggerOnScroll?: boolean
}

/**
 * Era-Residence-inspired masked line/word reveal typography.
 * Supports immediate hero reveals and bidirectional ScrollTrigger reveals.
 */
export function SplitText({
  text,
  as: Tag = 'h2',
  className = '',
  immediate = false,
  delay = 0,
  triggerOnScroll = true,
}: SplitTextProps) {
  const containerRef = useRef<HTMLElement>(null)
  const prefersReducedMotion = useReducedMotion()

  const lines = text.split('\n')

  useEffect(() => {
    const el = containerRef.current
    if (!el || prefersReducedMotion) return

    const words = el.querySelectorAll<HTMLElement>('[data-split-word]')
    if (words.length === 0) return

    const { gsap } = getGsap()
    const ctx = gsap.context(() => {
      if (immediate) {
        gsap.fromTo(
          words,
          { yPercent: 115, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.95,
            stagger: 0.045,
            delay,
            ease: 'power3.out',
          },
        )
      } else if (triggerOnScroll) {
        gsap.fromTo(
          words,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.04,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              end: 'top 42%',
              toggleActions: 'play none none reverse',
            },
          },
        )
      }
    }, el)

    return () => ctx.revert()
  }, [delay, immediate, prefersReducedMotion, triggerOnScroll, text])

  return (
    <Tag ref={containerRef as React.RefObject<never>} className={className}>
      {lines.map((line, lineIdx) => (
        <span key={lineIdx} className="block">
          {line.split(' ').map((word, wordIdx, arr) => (
            <span
              key={`${lineIdx}-${wordIdx}`}
              className="inline-block overflow-hidden align-bottom"
            >
              <span
                data-split-word=""
                className="inline-block will-change-transform"
              >
                {word}
                {wordIdx < arr.length - 1 ? '\u00A0' : ''}
              </span>
            </span>
          ))}
        </span>
      ))}
    </Tag>
  )
}
