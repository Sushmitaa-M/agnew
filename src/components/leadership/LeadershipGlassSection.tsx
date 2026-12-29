import { useLayoutEffect, useRef, useState } from 'react'
import { getGsap } from '@/animations/gsap'
import { TeamProfile } from '@/components/leadership/TeamProfile'
import {
  LEADERSHIP_ROLES,
  VENTURES,
  type AppRoute,
  type LeadershipRoleSpec,
} from '@/data/aintrixData'
import { useReducedMotion } from '@/hooks/useReducedMotion'

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M4 20 20 4M5 4h15v15" />
    </svg>
  )
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * 06 / Founding Team — Leadership.
 * Pinned scroll-driven 3D smoked-glass blade choreography: as the visitor
 * scrolls, `AINTRIX` → `RYZEWORKS` → `SHADOWS SPHERE` continuously counter-glide,
 * tilt in 3D perspective, sweep specular sheen, sync the bottom tab bar, and
 * crossfade the left focus description before releasing smoothly to Closing.
 */
const smooth = (v: number) => {
  const t = clamp01(v)
  return t * t * (3 - 2 * t)
}

/** Temporary placeholder names revealed when each card flips back on scroll. */
const DUMMY_LEADERS = [
  { name: 'Arjun Menon', title: 'Founder & Managing Director' },
  { name: 'Priya Nair', title: 'Creative Director' },
  { name: 'Vikram Rao', title: 'Head of Enterprise Systems' },
] as const

const FLIP_WINDOWS: ReadonlyArray<readonly [number, number]> = [
  [0.05, 0.24],
  [0.24, 0.43],
  [0.43, 0.62],
]

/**
 * 06 / Founding Team — Leadership.
 * Pinned scroll-driven 3D card flip: as the visitor scrolls, the three
 * smoked-glass entity blades flip cleanly along their horizontal axis
 * (`rotateX(180deg)`) in sequence to reveal each entity's leader on the back,
 * then hold pinned while the white Closing section rises up smoothly over it.
 */
export function LeadershipGlassSection({
  onNavigate,
}: {
  onNavigate: (route: AppRoute) => void
}) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [profile, setProfile] = useState<LeadershipRoleSpec | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const innerStageRef = useRef<HTMLDivElement>(null)
  const bladeRefs = useRef<Array<HTMLDivElement | null>>([])
  const innerRefs = useRef<Array<HTMLDivElement | null>>([])
  const sheenRefs = useRef<Array<HTMLSpanElement | null>>([])
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const jumpRef = useRef<(idx: number) => void>(() => {})
  const reduced = useReducedMotion()

  const activeRole = LEADERSHIP_ROLES[activeIndex] ?? LEADERSHIP_ROLES[0]

  useLayoutEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    if (!section || !stage || reduced) {
      jumpRef.current = (i: number) => setActiveIndex(i)
      return
    }

    const { gsap, ScrollTrigger } = getGsap()
    const media = gsap.matchMedia()

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const state = { p: 0 }
      let lastActive = -1

      // Gentle pre-pin entrance so heading & blades settle smoothly from Partnerships
      const enterTween = gsap.fromTo(
        stage.querySelectorAll('.lg-left, .lg-stage, .lg-tabs-wrap'),
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 92%',
            end: 'top 12%',
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        },
      )

      function render() {
        const p = clamp01(state.p)

        // Track focus smoothly across 0 (AINTRIX) → 1 (RYZEWORKS) → 2 (SHADOWS SPHERE)
        const s1 = smooth((p - 0.21) / 0.1)
        const s2 = smooth((p - 0.40) / 0.1)
        const focus = s1 + s2
        const nextIdx = Math.min(2, Math.max(0, Math.round(focus)))

        if (nextIdx !== lastActive) {
          lastActive = nextIdx
          setActiveIndex(nextIdx)
        }

        // Smoothly glide the bottom white tab indicator across the 3 columns
        if (indicatorRef.current) {
          indicatorRef.current.style.transform = `translate3d(${(focus * 100).toFixed(2)}%, 0, 0)`
        }

        // Clean sequential 3D X-axis card flip (no circular wobble)
        bladeRefs.current.forEach((wrap, i) => {
          if (!wrap) return
          const [start, end] = FLIP_WINDOWS[i] ?? [0.1, 0.4]
          const flipProgress = smooth((p - start) / (end - start))
          const midLift = Math.sin(flipProgress * Math.PI) // 0 → 1 → 0 arc while turning

          // Keep clean architectural static tilt with a crisp Z lift during the flip
          const baseRz = i === 0 ? 1.5 : i === 1 ? -1.5 : 1
          const tz = lerp(0, 56, midLift) + flipProgress * 12
          const sc = lerp(1, 1.035, midLift)

          wrap.style.transform = `translate3d(0, 0, ${tz.toFixed(1)}px) rotateZ(${baseRz}deg) scale(${sc.toFixed(3)})`
          wrap.style.zIndex = String(midLift > 0.08 ? 30 + i : 10 + (flipProgress > 0.5 ? 2 : 0) + i)
          wrap.style.opacity = String(lerp(0.76, 1, Math.max(flipProgress, i === nextIdx ? 1 : 0)))

          const inner = innerRefs.current[i]
          if (inner) {
            const angle = flipProgress * 180
            inner.style.transform = `rotateX(${angle.toFixed(2)}deg)`
          }

          const sheen = sheenRefs.current[i]
          if (sheen) {
            const sx = lerp(-40, 40, flipProgress)
            sheen.style.transform = `translateX(${sx.toFixed(1)}%)`
            sheen.style.opacity = String(lerp(0.28, 0.85, midLift))
          }
        })

        // Final curtain cover phase (p = 0.64 → 1.0): hold pinned & subtly recede
        // while the white Closing section rises up directly over Leadership
        const cover = smooth((p - 0.64) / 0.36)
        if (innerStageRef.current) {
          innerStageRef.current.style.transform = `translate3d(0, ${(-cover * 28).toFixed(1)}px, 0) scale(${lerp(1, 0.945, cover).toFixed(4)})`
          innerStageRef.current.style.opacity = String(lerp(1, 0.42, cover).toFixed(3))
        }
      }

      const tween = gsap.to(state, {
        p: 1,
        ease: 'none',
        onUpdate: render,
        scrollTrigger: {
          trigger: stage,
          pin: true,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * 2.8)}`,
          scrub: 0.72,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: render,
        },
      })

      render()
      const raf = requestAnimationFrame(() => ScrollTrigger.refresh())

      jumpRef.current = (idx: number) => {
        const st = tween.scrollTrigger
        if (!st) return
        const targetP = idx === 0 ? 0.24 : idx === 1 ? 0.43 : 0.62
        window.scrollTo({
          top: st.start + targetP * (st.end - st.start),
          behavior: 'smooth',
        })
      }

      return () => {
        cancelAnimationFrame(raf)
        jumpRef.current = (i: number) => setActiveIndex(i)
        enterTween.scrollTrigger?.kill()
        enterTween.kill()
        tween.scrollTrigger?.kill()
        tween.kill()
      }
    })

    return () => media.revert()
  }, [reduced])

  return (
    <section
      id="founding-team"
      ref={sectionRef}
      aria-labelledby="founding-team-heading"
      className="lg-section lg-section--pinned"
    >
      <div ref={stageRef} className="lg-stage-pin">
        <div ref={innerStageRef} className="lg-stage-content">
          <div className="aintrix-container lg-layout">
          {/* ── LEFT (~29%): Label, Heading, animated active focus description, Our people CTA */}
          <div className="lg-left">
            <p className="ax-label">06 / Founding team</p>
            <h2 id="founding-team-heading" className="lg-heading">
              Leadership
            </h2>
            <div key={activeRole.id} className="lg-focus-copy" aria-live="polite">
              <p className="lg-focus-text">{activeRole.focus}</p>
            </div>
            <button
              type="button"
              className="lg-people-link"
              onClick={() => onNavigate('/people')}
            >
              <span>Our people</span>
              <Arrow />
            </button>
          </div>

          {/* ── RIGHT (~71%): Three overlapping 3D smoked-glass flip blades */}
          <div className="lg-stage" role="group" aria-label="Select leadership entity">
            {LEADERSHIP_ROLES.map((role, i) => {
              const isActive = i === activeIndex
              const venture = VENTURES[i]
              const leader = DUMMY_LEADERS[i] ?? DUMMY_LEADERS[0]
              return (
                <div
                  key={role.id}
                  ref={(el) => {
                    bladeRefs.current[i] = el
                  }}
                  className="lg-blade-wrap"
                  data-slot={i}
                  data-active={isActive || undefined}
                >
                  <button
                    type="button"
                    className="lg-blade-btn"
                    aria-pressed={isActive}
                    aria-haspopup="dialog"
                    aria-label={`${venture.name} — ${leader.name}, ${leader.title}`}
                    onClick={() => {
                      if (isActive) {
                        setProfile(role)
                      } else {
                        jumpRef.current(i)
                      }
                    }}
                  >
                    <div
                      ref={(el) => {
                        innerRefs.current[i] = el
                      }}
                      className="lg-blade-inner"
                    >
                      {/* Front face: entity name */}
                      <div className="lg-blade lg-blade-front">
                        <span
                          ref={(el) => {
                            sheenRefs.current[i] = el
                          }}
                          className="lg-blade-sheen"
                          aria-hidden="true"
                        />
                        <span className="lg-blade-name">{venture.name}</span>
                      </div>

                      {/* Back face: leader name revealed on scroll flip */}
                      <div className="lg-blade lg-blade-back">
                        <div className="lg-blade-back-left">
                          <span className="lg-blade-back-eyebrow">{venture.name}</span>
                          <span className="lg-blade-back-name">{leader.name}</span>
                        </div>
                        <span className="lg-blade-back-role">{leader.title}</span>
                      </div>
                    </div>
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        {/* Bottom 3-column selector strip with smooth scroll-scrubbed white indicator */}
        <div className="aintrix-container lg-tabs-wrap">
          <div className="lg-tabs" role="tablist" aria-label="Leadership entities">
            <span
              ref={indicatorRef}
              className="lg-tab-indicator"
              aria-hidden="true"
            />
            {VENTURES.map((venture, i) => {
              const isActive = i === activeIndex
              return (
                <button
                  key={venture.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className="lg-tab"
                  onClick={() => jumpRef.current(i)}
                >
                  {venture.name}
                </button>
              )
            })}
          </div>
        </div>
        </div>
      </div>

      <TeamProfile profile={profile} onClose={() => setProfile(null)} />
    </section>
  )
}
