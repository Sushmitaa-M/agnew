export const INTRO_WORDMARK = 'AINTRIX' as const

/**
 * Configurable target letter isolated during Frame 04 and zoomed through in Frame 05.
 * Set to 'T' (the central letter of AINTRIX).
 */
export const INTRO_FOCUS_LETTER = 'T' as const

export const INTRO_SESSION_STORAGE_KEY = 'aintrix:intro-completed'

/**
 * Resolves the index of `INTRO_FOCUS_LETTER` inside `INTRO_WORDMARK`.
 */
export function getFocusLetterIndex(
  wordmark: string = INTRO_WORDMARK,
  targetLetter: string = INTRO_FOCUS_LETTER,
): number {
  const index = wordmark.indexOf(targetLetter)
  return index >= 0 ? index : Math.floor(wordmark.length / 2)
}
