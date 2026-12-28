import type { RefObject } from 'react'

interface FlashEffectProps {
  coreRef: RefObject<HTMLDivElement | null>
  bloomRef: RefObject<HTMLDivElement | null>
}

/**
 * Layered camera-exposure flash for Frame 02.
 * Controlled imperatively by GSAP to avoid React re-renders during animation.
 */
export function FlashEffect({ coreRef, bloomRef }: FlashEffectProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        ref={bloomRef}
        className="absolute inset-0 opacity-0 will-change-transform"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.65) 0%, rgba(181,181,181,0.22) 34%, rgba(5,5,5,0) 72%)',
        }}
      />
      <div
        ref={coreRef}
        className="absolute inset-0 bg-[#FFFFFF] opacity-0 will-change-[opacity]"
      />
    </div>
  )
}
