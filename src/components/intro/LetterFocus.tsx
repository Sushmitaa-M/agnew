import type { RefObject } from 'react'

interface LetterFocusProps {
  glowRef: RefObject<HTMLDivElement | null>
}

/**
 * Subtle radial illumination aura that highlights the isolated focal letter
 * during Frame 04 without introducing heavy DOM or filter overhead.
 */
export function LetterFocus({ glowRef }: LetterFocusProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden"
    >
      <div
        ref={glowRef}
        className="h-44 w-44 rounded-full opacity-0 will-change-transform sm:h-56 sm:w-56"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.28) 0%, rgba(181,181,181,0.12) 38%, rgba(5,5,5,0) 72%)',
        }}
      />
    </div>
  )
}
