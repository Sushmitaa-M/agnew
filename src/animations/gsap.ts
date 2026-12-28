import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

let isRegistered = false

/**
 * Registers GSAP plugins once and returns the configured GSAP instance.
 */
export function getGsap() {
  if (!isRegistered && typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger)
    isRegistered = true
  }
  return { gsap, ScrollTrigger }
}

/**
 * Creates a scoped GSAP context for deterministic React unmount cleanup.
 */
export function createAnimationContext(
  setup: (ctx: gsap.Context) => void,
  scope?: Element | object | string,
): () => void {
  const { gsap: instance } = getGsap()
  const context = instance.context(setup, scope)
  return () => context.revert()
}
