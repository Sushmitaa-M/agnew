import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { toCanvas } from 'html-to-image'
import { getGsap } from '@/animations/gsap'
import {
  NewspaperPageTurn,
  type PageTurnState,
  type TurnDirection,
} from '@/components/insights/NewspaperPageTurn'
import type { AppRoute } from '@/data/aintrixData'
import {
  INSIGHTS_ARTICLES,
  INSIGHTS_CATEGORIES,
  INSIGHTS_COPY,
  type InsightArticle,
  type InsightCategory,
} from '@/data/insightsData'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import './insightsPaper.css'

const CATEGORIES = INSIGHTS_CATEGORIES
const FEATURED_ARTICLES = INSIGHTS_ARTICLES

function ArticleMeta({ article }: { article: InsightArticle }) {
  return (
    <p className="font-mono text-[9.5px] font-medium tracking-[0.14em] text-[#3B3A37] uppercase">
      {article.category}
      {article.venture ? ` — ${article.venture}` : ''}
      <span className="text-[#6F6B63]"> / {article.editorialStatus}</span>
    </p>
  )
}

interface InsightsSubpageProps {
  route: AppRoute
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

/**
 * Interactive Digital Newspaper redesign strictly scoped to `/insights`
 * and `/insights/:slug`. Preserves global dark header, footer, content,
 * article routes, and category filtering.
 */
export function InsightsSubpage({ route, onNavigate }: InsightsSubpageProps) {
  const [selectedCategory, setSelectedCategory] = useState<InsightCategory>('All Insights')
  const [turn, setTurn] = useState<PageTurnState | null>(null)
  const isTurningRef = useRef(false)
  const turnIdRef = useRef(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  const articleSlug = route.startsWith('/insights/')
    ? route.replace('/insights/', '').trim()
    : ''
  const activeArticle = articleSlug
    ? FEATURED_ARTICLES.find((a) => a.slug === articleSlug) ?? null
    : null

  const filteredArticles = useMemo(() => {
    if (selectedCategory === 'All Insights') return FEATURED_ARTICLES
    if (selectedCategory === 'Company Updates') return []
    return FEATURED_ARTICLES.filter((a) => a.category === selectedCategory)
  }, [selectedCategory])

  // Preload destination image briefly before turning so there is never a blank frame
  const preloadImage = useCallback((src: string | undefined) => {
    if (!src) return Promise.resolve()
    return new Promise<void>((resolve) => {
      const img = new Image()
      const timer = window.setTimeout(resolve, 220)
      img.onload = () => {
        window.clearTimeout(timer)
        resolve()
      }
      img.onerror = () => {
        window.clearTimeout(timer)
        resolve()
      }
      img.src = src
    })
  }, [])

  // Capture the EXACT currently visible newspaper viewport (text, typography, images, paper)
  // directly below the stationary 64px global navbar for the WebGL curl mesh.
  const captureCurrentViewport = useCallback(async (): Promise<HTMLCanvasElement | null> => {
    const node = rootRef.current
    if (!node) return null

    const navH = 64
    const vw = window.innerWidth
    const vh = Math.max(1, window.innerHeight - navH)
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

    try {
      const fullCanvas = await toCanvas(node, {
        cacheBust: false,
        pixelRatio: dpr,
        backgroundColor: '#f1ede4',
        filter: (el) => {
          if (el instanceof HTMLElement && el.getAttribute('aria-hidden') === 'true' && el.classList.contains('fixed')) {
            return false
          }
          return true
        },
      })

      const crop = document.createElement('canvas')
      crop.width = Math.round(vw * dpr)
      crop.height = Math.round(vh * dpr)
      const ctx = crop.getContext('2d')
      if (!ctx) return null

      // Compute vertical offset of the visible window relative to `node`
      const rect = node.getBoundingClientRect()
      const srcY = Math.max(0, (navH - rect.top) * dpr)
      const srcH = Math.min(fullCanvas.height - srcY, vh * dpr)

      ctx.fillStyle = '#f1ede4'
      ctx.fillRect(0, 0, crop.width, crop.height)
      if (srcH > 0) {
        ctx.drawImage(
          fullCanvas,
          0,
          srcY,
          Math.min(fullCanvas.width, crop.width),
          srcH,
          0,
          0,
          Math.min(fullCanvas.width, crop.width),
          srcH,
        )
      }
      return crop
    } catch {
      return null
    }
  }, [])

  const runPageTurn = useCallback(
    async (targetRoute: AppRoute, direction: TurnDirection, preloadSrc?: string) => {
      // Guard against duplicate transitions on rapid clicks
      if (isTurningRef.current) return

      if (reducedMotion) {
        onNavigate(targetRoute)
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
        return
      }

      isTurningRef.current = true
      // Preload destination image AND snapshot the live current page in parallel
      const [, snapshot] = await Promise.all([
        preloadImage(preloadSrc),
        captureCurrentViewport(),
      ])

      if (!snapshot) {
        onNavigate(targetRoute)
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
        isTurningRef.current = false
        return
      }

      const id = ++turnIdRef.current
      // Keep the current page visually intact under the pixel-identical WebGL sheet
      // and switch the route strictly AFTER the first WebGL frame renders (`onReadyToSwitch`).
      setTurn({
        id,
        direction,
        snapshot,
        onReadyToSwitch: () => {
          onNavigate(targetRoute)
          window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
        },
        onComplete: () => {
          setTurn((current) => (current?.id === id ? null : current))
          isTurningRef.current = false
        },
      })
    },
    [captureCurrentViewport, onNavigate, preloadImage, reducedMotion],
  )

  const openArticle = useCallback(
    (slug: string) => {
      const dest = FEATURED_ARTICLES.find((a) => a.slug === slug)
      void runPageTurn(`/insights/${slug}` as AppRoute, 'forward', dest?.image)
    },
    [runPageTurn],
  )

  const backToInsights = useCallback(() => {
    void runPageTurn('/insights', 'reverse', FEATURED_ARTICLES[0]?.image)
  }, [runPageTurn])

  const goToContact = () => {
    onNavigate('/contact')
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }

  // Scoped GSAP newspaper press-in & scroll-linked reveals
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || reducedMotion) return

    const { gsap, ScrollTrigger } = getGsap()
    const ctx = gsap.context(() => {
      // Masthead double rule draw
      gsap.fromTo(
        '.in-double-rule',
        { scaleX: 0 },
        { scaleX: 1, duration: 0.72, ease: 'power3.inOut' },
      )

      // Masthead headline & deck subtle rise
      gsap.fromTo(
        '.in-press-in',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          stagger: 0.07,
          ease: 'power3.out',
        },
      )

      // Story blocks stagger smoothly on scroll
      const blocks = gsap.utils.toArray<HTMLElement>('.in-story-reveal')
      blocks.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.64,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              toggleActions: 'play none none reverse',
            },
          },
        )
      })

      // Subtle parallax on lead broadsheet photograph
      const leadImg = root.querySelector<HTMLImageElement>('.in-lead-parallax')
      if (leadImg) {
        gsap.fromTo(
          leadImg,
          { yPercent: -3, scale: 1.04 },
          {
            yPercent: 3,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: leadImg,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          },
        )
      }

      const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
      return () => cancelAnimationFrame(raf)
    }, root)

    return () => ctx.revert()
  }, [activeArticle, reducedMotion, selectedCategory])

  // ── Article Detail Edition (`/insights/:slug`) ─────────────────────────────
  if (activeArticle) {
    const related = FEATURED_ARTICLES.filter((a) => a.slug !== activeArticle.slug).slice(0, 3)

    return (
      <div ref={rootRef} className="in-paper min-h-dvh w-full pt-16">
        {/* Solid dark backing solely behind the global fixed header so nav text stays razor-sharp */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-30 h-16 bg-[#050505]"
        />
        <div className="aintrix-container py-8 sm:py-10">
          {/* Masthead bar */}
          <div className="in-press-in grid grid-cols-1 items-baseline gap-2 pb-3 sm:grid-cols-3">
            <div>
              <button
                type="button"
                onClick={backToInsights}
                className="inline-flex cursor-pointer items-center gap-2 font-mono text-[10px] font-medium tracking-[0.2em] text-[#2A2926] uppercase transition-opacity hover:opacity-65"
              >
                <span aria-hidden="true">←</span>
                <span>Back to Insights</span>
              </button>
            </div>
            <p className="in-serif text-center text-[20px] font-bold tracking-[0.06em] text-[#141413] uppercase">
              AINTRIX Insights
            </p>
            <span className="text-center font-mono text-[10px] font-medium tracking-[0.2em] text-[#3B3934] uppercase sm:text-right">
              Draft preview
            </span>
          </div>

          <div className="in-double-rule" />

          <article className="mt-6">
            {/* Meta row + full-width broadsheet headline */}
            <header className="in-press-in">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#262522] uppercase">
                <span>
                  {activeArticle.category}
                  {activeArticle.venture ? ` — ${activeArticle.venture}` : ''}
                </span>
                <span className="text-[#4E4B45]">Pending approval</span>
              </div>

              <h1 className="in-serif mt-3 max-w-5xl text-[clamp(2.25rem,4.9vw,4.35rem)] leading-[1.0] font-bold text-[#111110]">
                {activeArticle.title}
              </h1>
            </header>

            <div className="in-rule-top mt-6 pt-7">
              {/* Balanced 3-Column Broadsheet Body — all columns aligned cleanly */}
              <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-0">
                {/* Left column: serif deck + Draft Preview Notice + Editorial Enquiries */}
                <div className="in-press-in lg:col-span-3 lg:pr-6">
                  <p className="in-serif text-[17.5px] leading-[1.38] text-[#1A1918]">
                    {activeArticle.description}
                  </p>

                  <div className="in-rule-top mt-6 pt-5">
                    <p className="font-mono text-[9.5px] font-semibold tracking-[0.16em] text-[#262522] uppercase">
                      {INSIGHTS_COPY.draftPreviewNoticeLabel}
                    </p>
                    <p className="mt-2 text-[12px] leading-relaxed text-[#35332F]">
                      {INSIGHTS_COPY.draftPreviewNotice}
                    </p>
                  </div>

                  <div className="in-rule-top mt-5 pt-5">
                    <p className="font-mono text-[9.5px] font-semibold tracking-[0.16em] text-[#262522] uppercase">
                      {INSIGHTS_COPY.editorialEnquiriesLabel}
                    </p>
                    <p className="mt-2 text-[12px] leading-relaxed text-[#35332F]">
                      {INSIGHTS_COPY.editorialEnquiriesBody}
                    </p>
                    <button
                      type="button"
                      onClick={goToContact}
                      className="in-link-rule mt-3.5 cursor-pointer"
                    >
                      <span>Connect with AINTRIX</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </div>

                {/* Center column: crisp aspect-locked monochrome photograph */}
                <figure className="in-col-divider-left in-press-in lg:col-span-6 lg:px-6">
                  <div className="in-photo-frame aspect-[4/3] w-full max-h-[520px]">
                    <img
                      src={activeArticle.image}
                      alt={activeArticle.imageAlt}
                      className="in-lead-parallax h-full w-full object-cover object-center grayscale contrast-[1.08]"
                    />
                  </div>
                </figure>

                {/* Right column: More from AINTRIX Insights */}
                <aside className="in-col-divider-left in-story-reveal lg:col-span-3 lg:pl-6">
                  <p className="font-mono text-[9.5px] font-semibold tracking-[0.16em] text-[#262522] uppercase">
                    More from AINTRIX Insights
                  </p>
                  <div className="mt-4 flex flex-col gap-5">
                    {related.map((item, idx) => (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => openArticle(item.slug)}
                        className={`group grid w-full cursor-pointer grid-cols-12 items-start gap-3 text-left ${
                          idx > 0 ? 'in-rule-top pt-5' : ''
                        }`}
                      >
                        <div className="in-photo-frame col-span-5 aspect-[4/3] w-full">
                          <img
                            src={item.image}
                            alt={item.imageAlt}
                            className="h-full w-full object-cover grayscale contrast-[1.06]"
                          />
                        </div>
                        <div className="col-span-7">
                          <h2 className="in-serif text-[14.5px] leading-[1.18] font-bold text-[#111110]">
                            {item.title}
                          </h2>
                          <p className="mt-1.5 line-clamp-3 text-[10.5px] leading-[1.4] text-[#3B3934]">
                            {item.description}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </aside>
              </div>
            </div>
          </article>
        </div>

        {/* Closing dark broadsheet strip */}
        <section className="mt-4 bg-[#050505] py-7 text-white">
          <div className="aintrix-container flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <h2 className="in-serif text-[clamp(1.65rem,3vw,2.55rem)] leading-none font-bold text-white">
              The future begins with a conversation.
            </h2>
            <div className="flex items-center gap-8 sm:border-l sm:border-white/25 sm:pl-8">
              <button
                type="button"
                onClick={goToContact}
                className="cursor-pointer bg-white px-6 py-3 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#050505] uppercase transition-colors hover:bg-[#EAE6DC]"
              >
                Connect with AINTRIX →
              </button>
            </div>
          </div>
        </section>

        <NewspaperPageTurn turn={turn} />
      </div>
    )
  }

  // ── Newspaper Front Page (`/insights`) ─────────────────────────────────────
  const leadStory = FEATURED_ARTICLES[0]
  const sideStories = FEATURED_ARTICLES.slice(1, 3)
  const lowerStories = FEATURED_ARTICLES.slice(3, 6)

  return (
    <div ref={rootRef} className="in-paper min-h-dvh w-full pt-16">
      {/* Solid dark backing solely behind the global fixed header so nav text stays razor-sharp */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-30 h-16 bg-[#050505]"
      />
      <div className="aintrix-container py-6 sm:py-8">
        {/* Masthead Header */}
        <header className="in-press-in">
          <div className="grid grid-cols-1 items-baseline gap-2 pb-2.5 sm:grid-cols-3">
            <span className="hidden font-mono text-[9.5px] tracking-[0.2em] text-[#5B5851] uppercase sm:block">
              Insights
            </span>
            <p className="in-serif text-center text-[20px] font-bold tracking-[0.06em] text-[#141413] uppercase">
              AINTRIX Insights
            </p>
            <span className="text-center font-mono text-[9.5px] font-medium tracking-[0.22em] text-[#3B3934] uppercase sm:text-right">
              Editorial Journal
            </span>
          </div>

          <div className="in-double-rule" />

          <h1 className="in-serif mt-4 text-[clamp(2.25rem,5.1vw,4.65rem)] leading-[1.02] font-bold text-[#111110] lg:whitespace-nowrap">
            Perspectives on what comes next.
          </h1>
          <p className="in-serif mt-2.5 max-w-[76ch] text-[clamp(0.95rem,1.25vw,1.12rem)] leading-snug text-[#2D2C28]">
            Exploring ideas, emerging industries, enterprise development and the systems that shape the future. Discover perspectives, research and updates from across the AINTRIX ecosystem.
          </p>
        </header>

        {/* Functional Newspaper Category Strip */}
        <nav
          aria-label="Filter insights by category"
          className="in-rule-top in-rule-bottom in-press-in mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 py-2.5"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(category)}
                className={`relative cursor-pointer py-1 font-mono text-[9.5px] font-semibold tracking-[0.15em] uppercase transition-colors ${
                  active
                    ? 'text-[#0E0E0D] underline decoration-[2px] underline-offset-[10px]'
                    : 'text-[#5A5751] hover:text-[#141413]'
                }`}
              >
                {category}
              </button>
            )
          })}
        </nav>

        {/* ── Category View: Company Updates Empty State ───────────────────── */}
        <div key={selectedCategory} className="in-filter-settle">
        {selectedCategory === 'Company Updates' ? (
          <section className="in-story-reveal py-16">
            <p className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#4C4944] uppercase">
              Company updates
            </p>
            <p className="in-serif mt-4 max-w-[56ch] text-2xl leading-snug text-[#1C1B19]">
              No verified company announcements are currently published.
            </p>
            <p className="mt-3 max-w-[54ch] text-sm leading-relaxed text-[#4C4944]">
              Announcements, venture developments, institutional initiatives and milestones from across the AINTRIX ecosystem will appear here once released.
            </p>
          </section>
        ) : selectedCategory === 'All Insights' ? (
          <>
            {/* ── Front Page Asymmetric Broadsheet Grid (Articles 01–03) ───── */}
            <section className="mt-6 grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-0">
              {/* Left Lead Story (01) */}
              <article className="in-story-reveal lg:col-span-7 lg:pr-7">
                <button
                  type="button"
                  onClick={() => openArticle(leadStory.slug)}
                  className="group block w-full cursor-pointer text-left"
                >
                  <ArticleMeta article={leadStory} />
                  <h2 className="in-serif mt-2 text-[clamp(1.9rem,3.3vw,3.1rem)] leading-[1.04] font-bold text-[#111110]">
                    {leadStory.title}
                  </h2>
                  <p className="mt-2 max-w-[58ch] text-[14px] leading-relaxed text-[#2C2B27]">
                    {leadStory.description}
                  </p>
                  <span className="in-link-rule mt-3">
                    <span>Preview article</span>
                    <span aria-hidden="true">↗</span>
                  </span>

                  <div className="in-photo-frame mt-4 aspect-[16/8.6] w-full">
                    <img
                      src={leadStory.image}
                      alt={leadStory.imageAlt}
                      className="in-lead-parallax h-full w-full object-cover grayscale contrast-[1.06]"
                    />
                  </div>
                </button>
              </article>

              {/* Right Stacked Briefs (02 & 03) */}
              <div className="in-col-divider-left flex flex-col justify-start gap-6 lg:col-span-5 lg:pl-7">
                {sideStories.map((article, idx) => (
                  <article
                    key={article.slug}
                    className={`in-story-reveal ${idx > 0 ? 'in-rule-top pt-6' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => openArticle(article.slug)}
                      className="group block w-full cursor-pointer text-left"
                    >
                      <ArticleMeta article={article} />
                      <div className="mt-2.5 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-start">
                        <div className="in-photo-frame aspect-[4/3] w-full sm:col-span-5">
                          <img
                            src={article.image}
                            alt={article.imageAlt}
                            className="h-full w-full object-cover grayscale contrast-[1.06]"
                          />
                        </div>
                        <div className="sm:col-span-7">
                          <h2 className="in-serif text-[20px] leading-[1.15] font-bold text-[#111110]">
                            {article.title}
                          </h2>
                          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#35332F]">
                            {article.description}
                          </p>
                          <span className="in-link-rule mt-3">
                            <span>Preview article</span>
                            <span aria-hidden="true">↗</span>
                          </span>
                        </div>
                      </div>
                    </button>
                  </article>
                ))}
              </div>
            </section>

            {/* ── Lower 3-Column Broadsheet Strip (Articles 04–06) ─────────── */}
            <section className="in-rule-top mt-7 grid grid-cols-1 gap-7 pt-6 md:grid-cols-3 md:gap-0">
              {lowerStories.map((article, idx) => (
                <article
                  key={article.slug}
                  className={`in-story-reveal ${
                    idx > 0 ? 'md:border-l md:border-[#141413]/24 md:pl-5' : ''
                  } ${idx < lowerStories.length - 1 ? 'md:pr-5' : ''}`}
                >
                  <button
                    type="button"
                    onClick={() => openArticle(article.slug)}
                    className="group block w-full cursor-pointer text-left"
                  >
                    <ArticleMeta article={article} />
                    <div className="mt-3 grid grid-cols-12 items-start gap-3.5">
                      <div className="in-photo-frame col-span-5 aspect-square w-full">
                        <img
                          src={article.image}
                          alt={article.imageAlt}
                          className="h-full w-full object-cover grayscale contrast-[1.06]"
                        />
                      </div>
                      <div className="col-span-7 min-w-0">
                        <h2 className="in-serif text-[17px] leading-[1.2] font-bold text-[#111110]">
                          {article.title}
                        </h2>
                        <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#383631]">
                          {article.description}
                        </p>
                        <span className="in-link-rule mt-2.5">
                          <span>Preview article</span>
                          <span aria-hidden="true">↗</span>
                        </span>
                      </div>
                    </div>
                  </button>
                </article>
              ))}
            </section>
          </>
        ) : (
          /* ── Filtered Category Grid ─────────────────────────────────────── */
          <section className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article) => (
              <article key={article.slug} className="in-story-reveal in-rule-top pt-6">
                <button
                  type="button"
                  onClick={() => openArticle(article.slug)}
                  className="group block w-full cursor-pointer text-left"
                >
                  <ArticleMeta article={article} />
                  <div className="in-photo-frame mt-3 aspect-[16/10] w-full">
                    <img
                      src={article.image}
                      alt={article.imageAlt}
                      className="h-full w-full object-cover grayscale contrast-[1.06]"
                    />
                  </div>
                  <h2 className="in-serif mt-4 text-[24px] leading-[1.12] font-bold text-[#111110]">
                    {article.title}
                  </h2>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#35332F]">
                    {article.description}
                  </p>
                  <span className="in-link-rule mt-4">
                    <span>Preview article</span>
                    <span aria-hidden="true">↗</span>
                  </span>
                </button>
              </article>
            ))}
          </section>
        )}
        </div>

        {/* ── Company Updates Broadsheet Band ─────────────────────────────── */}
        <section
          aria-label="Company updates"
          className="in-rule-top in-story-reveal mt-8 grid grid-cols-1 gap-6 pt-7 lg:grid-cols-12 lg:items-center"
        >
          <div className="lg:col-span-5 lg:pr-8">
            <h2 className="in-serif text-[clamp(2rem,3vw,2.65rem)] leading-[1.05] font-bold text-[#111110]">
              {INSIGHTS_COPY.companyUpdates.heading}
            </h2>
            <p className="mt-2.5 max-w-[44ch] text-[13px] leading-relaxed text-[#35332F]">
              {INSIGHTS_COPY.companyUpdates.description}
            </p>
          </div>
          <div className="in-col-divider-left flex items-center py-4 lg:col-span-7 lg:pl-8">
            <p className="text-[14px] text-[#2F2E2B]">
              {INSIGHTS_COPY.companyUpdates.status}
            </p>
          </div>
        </section>
      </div>

      {/* ── Dark Closing Strip directly above the existing global footer ─── */}
      <section className="mt-4 bg-[#050505] py-7 text-white">
        <div className="aintrix-container flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <h2 className="in-serif text-[clamp(1.65rem,3vw,2.55rem)] leading-none font-bold text-white">
            The future begins with a conversation.
          </h2>
          <div className="flex items-center gap-8 sm:border-l sm:border-white/25 sm:pl-8">
            <button
              type="button"
              onClick={goToContact}
              className="cursor-pointer bg-white px-6 py-3 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#050505] uppercase transition-colors hover:bg-[#EAE6DC]"
            >
              Connect with AINTRIX →
            </button>
          </div>
        </div>
      </section>

      <NewspaperPageTurn turn={turn} />
    </div>
  )
}
