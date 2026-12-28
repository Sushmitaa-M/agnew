import { useEffect, useLayoutEffect, useRef } from 'react'
import { getGsap } from '@/animations/gsap'
import { VENTURES, type AppRoute } from '@/data/aintrixData'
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

interface Chapter {
  id: string
  index: string
  name: string
  category: string
  image: string
  alt: string
  summary: string
  pillars: string[]
  route: AppRoute
  bgTone: string
}

const CHAPTERS: Chapter[] = [
  {
    id: 'aintrix',
    index: '01',
    name: VENTURES[0].name,
    category: VENTURES[0].category,
    image: '/assets/philosophy/aintrix.jpg',
    alt: 'Black sphere surrounded by orbital pathways representing AINTRIX',
    summary: VENTURES[0].summary,
    pillars: VENTURES[0].pillars,
    route: VENTURES[0].route,
    bgTone: '#080809',
  },
  {
    id: 'ryzeworks',
    index: '02',
    name: VENTURES[1].name,
    category: VENTURES[1].category,
    image: '/assets/philosophy/ryzeworks.jpg',
    alt: 'Floating monochrome editorial design sheets representing RYZEWORKS',
    summary: VENTURES[1].summary,
    pillars: VENTURES[1].pillars,
    route: VENTURES[1].route,
    bgTone: '#131416',
  },
  {
    id: 'shadows-sphere',
    index: '03',
    name: VENTURES[2].name,
    category: VENTURES[2].category,
    image: '/assets/philosophy/shadows-sphere.jpg',
    alt: 'Floating digital software interfaces representing SHADOWS SPHERE',
    summary: VENTURES[2].summary,
    pillars: VENTURES[2].pillars,
    route: VENTURES[2].route,
    bgTone: '#060708',
  },
]

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smooth = (v: number) => {
  const t = clamp01(v)
  return t * t * (3 - 2 * t)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * Our Philosophy — dual-level scroll-driven choreography.
 *
 * Level 1 (inside the shared persistent black container):
 *   The 3 exact uploaded images unfold from a compact layered stack into a
 *   clipped right-to-left horizontal carousel track with synchronized
 *   clipping-mask typography reveals (`AINTRIX` → `RYZEWORKS` → `SHADOWS SPHERE`).
 *
 * Level 2 (full-section editorial canvas):
 *   A single pinned ScrollTrigger drives the right-side editorial compositions
 *   horizontally from right to left with independent parallax, ending on a
 *   gathered 3-image composition with `ONE VISION. DISTINCT CAPABILITIES.`
 *   sweeping across in crisp contrasting typography before gliding smoothly
 *   upward into the next section.
 */
export function OurPhilosophySection({
  onNavigate,
}: {
  onNavigate: (route: AppRoute) => void
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<Array<HTMLDivElement | null>>([])
  const titleRefs = useRef<Array<HTMLSpanElement | null>>([])
  const panelTrackRef = useRef<HTMLDivElement>(null)
  const panelRefs = useRef<Array<HTMLElement | null>>([])
  const introRef = useRef<HTMLDivElement>(null)
  const finaleRef = useRef<HTMLDivElement>(null)
  const finaleTextBlackRef = useRef<HTMLDivElement>(null)
  const finaleTextWhiteWrapRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()

  // Preload all three uploaded images eagerly
  useEffect(() => {
    CHAPTERS.forEach((ch) => {
      const img = new Image()
      img.decoding = 'async'
      img.src = ch.image
    })
  }, [])

  useLayoutEffect(() => {
    const stage = stageRef.current
    const box = boxRef.current
    const panelTrack = panelTrackRef.current
    const intro = introRef.current
    const finale = finaleRef.current
    const finBlack = finaleTextBlackRef.current
    const finWhiteWrap = finaleTextWhiteWrapRef.current
    if (!stage || !box || !panelTrack || reduced) return

    const { gsap, ScrollTrigger } = getGsap()
    const media = gsap.matchMedia()

    const setLightNav = (active: boolean) => {
      const root = document.documentElement
      if (active) {
        root.dataset.fiLightNav = 'true'
        delete root.dataset.fiPinned
        delete root.dataset.fiHeaderPeek
      } else {
        delete root.dataset.fiLightNav
      }
    }

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const state = { p: 0 }

      function render() {
        const p = clamp01(state.p)
        const vw = window.innerWidth
        const isMobile = vw <= 900

        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${p})`
        }

        // Smooth tonal modulation inside the persistent black visual container
        if (p < 0.35) {
          box!.style.backgroundColor = '#080809'
        } else if (p < 0.55) {
          box!.style.backgroundColor = '#141518'
        } else {
          box!.style.backgroundColor = '#060708'
        }

        // Subtle container breathing shift as chapters move horizontally
        const boxShiftX = isMobile ? 0 : lerp(0, -14, Math.sin(p * Math.PI))
        const finaleBlend = smooth((p - 0.80) / 0.14)
        const exitLift = smooth((p - 0.90) / 0.10)
        box!.style.transform = `translate3d(${boxShiftX}px, ${-exitLift * 36}px, 0) scale(${lerp(1, 0.96, exitLift)})`

        // ── Timeline phases:
        //   0.00–0.15: Intro + compact layered stack (AINTRIX in front)
        //   0.15–0.35: Chapter 01 — AINTRIX
        //   0.35–0.55: Chapter 02 — RYZEWORKS
        //   0.55–0.80: Chapter 03 — SHADOWS SPHERE
        //   0.80–1.00: Final balanced 3-image gather + ONE VISION statement + upward release
        const unfold = smooth((p - 0.08) / 0.14) // 0 = compact stack, 1 = horizontal carousel
        // Continuous carousel index: 0 (AINTRIX) → 1 (RYZEWORKS) → 2 (SHADOWS SPHERE)
        const slideIdx = smooth((p - 0.30) / 0.14) + smooth((p - 0.52) / 0.14)

        // Internal 3-card choreography inside the black container
        const boxW = box!.clientWidth || 500
        const spacing = isMobile ? boxW * 0.78 : boxW * 0.84

        CHAPTERS.forEach((_, i) => {
          const card = cardRefs.current[i]
          if (!card) return

          // Initial compact stack offsets (AINTRIX on front)
          const stackX = i * 24 - 16
          const stackY = -i * 12 + 8
          const stackR = i * 2.8 - 1.5
          const stackS = 1 - i * 0.065

          // Active horizontal carousel track positions
          const trackX = (i - slideIdx) * spacing
          const dist = Math.abs(i - slideIdx)
          const trackS = clamp01(1 - dist * 0.16)
          const trackOp = i === 0 ? 1 : clamp01(1 - dist * 0.36)

          // Finale gathered balanced composition (all 3 images clearly visible together)
          const gatherX = (i - 1) * (isMobile ? boxW * 0.22 : boxW * 0.24)
          const gatherY = i === 1 ? -10 : 12
          const gatherR = (i - 1) * 5.5
          const gatherS = i === 1 ? 0.76 : 0.68

          let cx = lerp(stackX, trackX, unfold)
          let cy = lerp(stackY, 0, unfold)
          let cr = lerp(stackR, 0, unfold)
          let cs = lerp(stackS, trackS, unfold)
          let op = lerp(i === 0 ? 1 : 0.86 - i * 0.14, Math.max(0.28, trackOp), unfold)

          // Blend smoothly into gathered final 3-image composition
          cx = lerp(cx, gatherX, finaleBlend)
          cy = lerp(cy, gatherY, finaleBlend)
          cr = lerp(cr, gatherR, finaleBlend)
          cs = lerp(cs, gatherS, finaleBlend)
          op = lerp(op, 1, finaleBlend)

          card.style.transform = `translate3d(${cx}px, ${cy}px, 0) rotate(${cr}deg) scale(${cs})`
          card.style.opacity = String(op)
          card.style.zIndex = String(
            finaleBlend > 0.5
              ? i === 1
                ? 5
                : 3 + i
              : Math.round(10 - dist * 3 - (unfold < 0.3 ? i * 2 : 0)),
          )
        })

        // Clipping-mask company name reveal inside bottom of black container
        CHAPTERS.forEach((_, i) => {
          const label = titleRefs.current[i]
          if (!label) return
          const activeAmt = 1 - clamp01(Math.abs(i - slideIdx) * 1.4)
          const visible = activeAmt * (1 - finaleBlend)
          const shiftY = (i - slideIdx) * 115
          label.style.transform = `translate3d(0, ${shiftY}%, 0)`
          label.style.opacity = String(visible)
        })

        // ── Right-side horizontal editorial storytelling panels (Video 2!)
        const introOut = smooth((p - 0.12) / 0.12)
        if (intro) {
          intro.style.opacity = String(1 - introOut)
          intro.style.transform = `translate3d(${-introOut * 90}px, 0, 0)`
          intro.style.pointerEvents = introOut > 0.7 ? 'none' : 'auto'
        }

        // Slide horizontal chapter track right → left with independent parallax
        const panelWidth = panelTrack!.clientWidth || 600
        const trackProgress = smooth((p - 0.14) / 0.10) // enters AINTRIX cleanly
        const chapterShift = slideIdx
        const trackOffset = -chapterShift * panelWidth - finaleBlend * panelWidth * 0.65
        panelTrack!.style.opacity = String(trackProgress * (1 - finaleBlend))
        panelTrack!.style.transform = `translate3d(${trackOffset}px, 0, 0)`
        panelTrack!.style.pointerEvents = trackProgress > 0.4 && finaleBlend < 0.5 ? 'auto' : 'none'

        panelRefs.current.forEach((panel, i) => {
          if (!panel) return
          const d = i - slideIdx
          const heading = panel.querySelector<HTMLElement>('.op-ch-heading')
          const desc = panel.querySelector<HTMLElement>('.op-ch-body')
          if (heading) heading.style.transform = `translate3d(${d * 42}px, 0, 0)`
          if (desc) desc.style.transform = `translate3d(${d * 78}px, 0, 0)`
        })

        // ── Finale: ONE VISION. DISTINCT CAPABILITIES. with crisp contrast overlay
        if (finale) {
          finale.style.opacity = String(finaleBlend)
          finale.style.transform = `translate3d(0, ${(1 - finaleBlend) * 32 - exitLift * 40}px, 0)`
          finale.style.pointerEvents = finaleBlend > 0.6 ? 'auto' : 'none'
        }

        if (finBlack && finWhiteWrap) {
          const textT = smooth((p - 0.78) / 0.18)
          const tx = lerp(vw * 0.55, -vw * 0.12, textT)
          finBlack.style.transform = `translate3d(${tx}px, -50%, 0)`
          const whiteText = finWhiteWrap.querySelector<HTMLElement>('.op-finale-marquee-white')
          if (whiteText) whiteText.style.transform = `translate3d(${tx}px, -50%, 0)`
          finBlack.style.opacity = String(finaleBlend)
          finWhiteWrap.style.opacity = String(finaleBlend)
          const boxRect = box!.getBoundingClientRect()
          const topPx = Math.max(0, boxRect.top)
          const rightPx = Math.max(0, window.innerWidth - boxRect.right)
          const botPx = Math.max(0, window.innerHeight - boxRect.bottom)
          const leftPx = Math.max(0, boxRect.left)
          finWhiteWrap.style.clipPath = `inset(${topPx.toFixed(1)}px ${rightPx.toFixed(1)}px ${botPx.toFixed(1)}px ${leftPx.toFixed(1)}px round 16px)`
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
          end: () => `+=${Math.round(window.innerHeight * 5.2)}`,
          scrub: 0.72,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onEnter: () => setLightNav(true),
          onEnterBack: () => setLightNav(true),
          onLeave: () => setLightNav(false),
          onLeaveBack: () => setLightNav(true),
          onRefresh: render,
        },
      })

      render()
      const raf = requestAnimationFrame(() => ScrollTrigger.refresh())

      return () => {
        cancelAnimationFrame(raf)
        setLightNav(false)
        tween.scrollTrigger?.kill()
        tween.kill()
      }
    })

    return () => {
      setLightNav(false)
      media.revert()
    }
  }, [reduced])

  return (
    <section
      id="philosophy"
      ref={sectionRef}
      aria-labelledby="philosophy-heading"
      className="op-section"
    >
      <div ref={stageRef} className="op-stage">
        <div className="op-layout">
          {/* ── LEFT: One shared persistent black visual container (Video 1 choreography) */}
          <div className="op-left">
            <div ref={boxRef} className="op-black-box">
              <div className="op-carousel-viewport">
                {CHAPTERS.map((ch, i) => (
                  <div
                    key={ch.id}
                    ref={(el) => {
                      cardRefs.current[i] = el
                    }}
                    className="op-card"
                  >
                    <img
                      src={ch.image}
                      alt={ch.alt}
                      className="op-card-img"
                    />
                  </div>
                ))}
              </div>

              {/* Clipping-mask animated company name beneath active image */}
              <div className="op-box-label-mask" aria-live="polite">
                {CHAPTERS.map((ch, i) => (
                  <span
                    key={ch.id}
                    ref={(el) => {
                      titleRefs.current[i] = el
                    }}
                    className="op-box-label"
                  >
                    {ch.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* ── RIGHT: Continuous horizontal editorial storytelling track (Video 2 choreography) */}
          <div className="op-right">
            {/* Opening intro statement (0–15%) */}
            <div ref={introRef} className="op-intro">
              <p className="op-eyebrow">02 / Our philosophy</p>
              <h2 id="philosophy-heading" className="op-main-heading">
                IDEAS ARE THE BEGINNING.
                <br />
                EXECUTION BUILDS THE FUTURE.
              </h2>
              <p className="op-main-lead">
                AINTRIX GLOBAL PRIVATE LIMITED serves as the parent venture structure
                overseeing operating businesses (RYZEWORKS and SHADOWS SPHERE), frontier
                exploration across six domains, and institutional partnerships.
              </p>
              <p className="op-scroll-hint">Scroll to explore the ecosystem →</p>
            </div>

            {/* Horizontal chapter track (15–80%) */}
            <div ref={panelTrackRef} className="op-track">
              {CHAPTERS.map((ch, i) => (
                <article
                  key={ch.id}
                  ref={(el) => {
                    panelRefs.current[i] = el
                  }}
                  className="op-panel"
                >
                  <p className="op-ch-meta">
                    <span>{ch.index} / 03</span>
                    <span className="op-ch-sep" aria-hidden="true" />
                    <span>{ch.category}</span>
                  </p>
                  <h3 className="op-ch-heading">{ch.name}</h3>
                  <p className="op-ch-body">{ch.summary}</p>
                  <ul className="op-ch-pillars">
                    {ch.pillars.map((pillar) => (
                      <li key={pillar}>{pillar}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="op-ch-cta"
                    onClick={() => onNavigate(ch.route)}
                  >
                    Explore {ch.name} <Arrow />
                  </button>
                </article>
              ))}
            </div>

            {/* Concluding panel (80–100%) */}
            <div ref={finaleRef} className="op-finale-copy">
              <p className="op-eyebrow">Ecosystem alignment</p>
              <h3 className="op-finale-heading">
                ONE VISION.
                <br />
                DISTINCT CAPABILITIES.
              </h3>
              <p className="op-main-lead">
                Three distinct structures operating on shared discipline — origination,
                creative infrastructure, and enterprise systems moving as one ecosystem.
              </p>
              <button
                type="button"
                className="op-ch-cta"
                onClick={() => onNavigate('/company')}
              >
                Inside AINTRIX <Arrow />
              </button>
            </div>
          </div>
        </div>

        {/* Dual-layer contrasting finale statement (black on white, white over black box) */}
        <div ref={finaleTextBlackRef} className="op-finale-marquee op-finale-marquee-black" aria-hidden="true">
          ONE VISION. DISTINCT CAPABILITIES.
        </div>
        <div ref={finaleTextWhiteWrapRef} className="op-finale-white-clip" aria-hidden="true">
          <div className="op-finale-marquee op-finale-marquee-white">
            ONE VISION. DISTINCT CAPABILITIES.
          </div>
        </div>

        {/* Thin bottom scroll progress hairline */}
        <div className="op-progress-track" aria-hidden="true">
          <span ref={progressBarRef} className="op-progress-bar" />
        </div>
      </div>
    </section>
  )
}
