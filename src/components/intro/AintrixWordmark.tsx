import { useId, type RefObject } from 'react'
import { INTRO_WORDMARK } from '@/components/intro/constants'

interface AintrixWordmarkProps {
  groupRef: RefObject<HTMLDivElement | null>
  focusIndex: number
  setLetterRef: (index: number) => (node: HTMLDivElement | null) => void
}

interface GlyphSpec {
  char: string
  viewBox: string
  widthClass: string
  path: string
}

/**
 * Exact geometric SVG letterforms matching the uploaded AINTRIX brand wordmark:
 * - Chevron 'A' without crossbar
 * - Sharp vertical 'I'
 * - Geometric 'N'
 * - Wide architectural 'T'
 * - Open-top-left futuristic 'R'
 * - Crisp overlapping 'X'
 */
const GLYPH_SPECS: GlyphSpec[] = [
  {
    char: 'A',
    viewBox: '0 0 116 100',
    widthClass: 'w-[clamp(2.35rem,9vw,6.2rem)]',
    path: 'M58 2 L114 98 H94 L58 34 L22 98 H2 Z',
  },
  {
    char: 'I',
    viewBox: '0 0 28 100',
    widthClass: 'w-[clamp(0.58rem,2.2vw,1.5rem)]',
    path: 'M4 2 H24 V98 H4 Z',
  },
  {
    char: 'N',
    viewBox: '0 0 100 100',
    widthClass: 'w-[clamp(2.05rem,7.8vw,5.35rem)]',
    path: 'M4 2 H22 L78 72 V2 H96 V98 H78 L22 28 V98 H4 Z',
  },
  {
    char: 'T',
    viewBox: '0 0 104 100',
    widthClass: 'w-[clamp(2.15rem,8.1vw,5.6rem)]',
    path: 'M2 2 H102 V19 H61 V98 H43 V19 H2 Z',
  },
  {
    char: 'R',
    viewBox: '0 0 98 100',
    widthClass: 'w-[clamp(2rem,7.6vw,5.25rem)]',
    // Open-top-left futuristic R matching the reference wordmark
    path: 'M4 2 H62 C82 2 94 14 94 31 C94 46 84 56 67 59 L95 98 H74 L48 61 H23 V98 H5 V44 H61 C71 44 76 39 76 31 C76 23 71 18 61 18 H4 Z',
  },
  {
    char: 'I',
    viewBox: '0 0 28 100',
    widthClass: 'w-[clamp(0.58rem,2.2vw,1.5rem)]',
    path: 'M4 2 H24 V98 H4 Z',
  },
  {
    char: 'X',
    viewBox: '0 0 108 100',
    widthClass: 'w-[clamp(2.2rem,8.4vw,5.8rem)]',
    path: 'M4 2 H26 L54 39 L82 2 H104 L65 50 L105 98 H83 L54 60 L25 98 H3 L43 50 Z',
  },
]

/**
 * Renders the custom metallic silver-white AINTRIX wordmark with individual
 * letter containers for sequential reveal, focal isolation, and camera zoom.
 */
export function AintrixWordmark({
  groupRef,
  focusIndex,
  setLetterRef,
}: AintrixWordmarkProps) {
  const uid = useId().replace(/:/g, '')
  const metallicId = `aintrix-metallic-${uid}`
  const specularId = `aintrix-specular-${uid}`

  return (
    <div
      ref={groupRef}
      aria-label={INTRO_WORDMARK}
      className="relative z-20 flex flex-col items-center justify-center select-none"
    >
      {/* Shared SVG gradient definitions for the metallic silver-white finish */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <linearGradient id={metallicId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="28%" stopColor="#DCDCDC" />
            <stop offset="52%" stopColor="#9E9E9E" />
            <stop offset="76%" stopColor="#F5F5F5" />
            <stop offset="100%" stopColor="#B5B5B5" />
          </linearGradient>
          <linearGradient id={specularId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.9)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.22)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.75)" />
          </linearGradient>
        </defs>
      </svg>

      <div className="flex items-end justify-center gap-[clamp(0.42rem,1.7vw,1.35rem)]">
        {GLYPH_SPECS.map((glyph, index) => {
          const isFocus = index === focusIndex
          return (
            <div
              key={`${glyph.char}-${index}`}
              ref={setLetterRef(index)}
              data-intro-focus={isFocus ? 'true' : 'false'}
              className={`relative flex items-center justify-center opacity-0 will-change-transform ${glyph.widthClass} h-[clamp(2.05rem,7.8vw,5.35rem)]`}
              style={{
                filter: isFocus
                  ? 'drop-shadow(0 0 22px rgba(255, 255, 255, 0.36))'
                  : 'drop-shadow(0 0 12px rgba(255, 255, 255, 0.14))',
              }}
            >
              <svg
                viewBox={glyph.viewBox}
                className="h-full w-full overflow-visible"
                aria-hidden="true"
              >
                <path
                  d={glyph.path}
                  fill={`url(#${metallicId})`}
                  stroke={`url(#${specularId})`}
                  strokeWidth="1.25"
                  strokeLinejoin="miter"
                />
              </svg>
            </div>
          )
        })}
      </div>

      {/* Subtle reflective horizon line beneath the wordmark baseline */}
      <div
        aria-hidden="true"
        className="mt-[2px] h-px w-[112%] opacity-45"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 20%, rgba(255,255,255,0.85) 50%, rgba(255,255,255,0.55) 80%, rgba(255,255,255,0) 100%)',
        }}
      />
    </div>
  )
}
