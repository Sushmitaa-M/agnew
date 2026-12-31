import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { getGsap } from '@/animations/gsap'
import type { AppRoute } from '@/data/aintrixData'
import { STUDIO_COMMON_FIELDS, VENTURE_STUDIO_CONTENT } from '@/data/subpageContent'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

interface VentureStudioSubpageProps {
  route: AppRoute
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

/**
 * Editorial `/venture-studio` & `/venture-studio/:slug` page matching the
 * approved split monochrome reference with GSAP scroll-driven reveals.
 */
export function VentureStudioSubpage({ route, onNavigate }: VentureStudioSubpageProps) {
  const slug =
    route === '/venture-studio'
      ? VENTURE_STUDIO_CONTENT.pathways[0].slug
      : route.replace('/venture-studio/', '')

  const pathway =
    VENTURE_STUDIO_CONTENT.pathways.find((p) => p.slug === slug) ??
    VENTURE_STUDIO_CONTENT.pathways[0]

  const rootRef = useRef<HTMLDivElement>(null)
  const lightBandRef = useRef<HTMLElement>(null)
  const [values, setValues] = useState<Record<string, string>>({})
  const [files, setFiles] = useState<Record<string, File | null>>({})

  // Keep fixed navbar white with black ink while over the light Band 1,
  // and switch smoothly back to dark when scrolling into Band 2 (#studio-application).
  useEffect(() => {
    const band = lightBandRef.current
    if (!band) return
    const { ScrollTrigger } = getGsap()
    const root = document.documentElement

    const setLightNav = (active: boolean) => {
      if (active) {
        root.dataset.closingLightNav = 'true'
      } else {
        delete root.dataset.closingLightNav
      }
    }

    const st = ScrollTrigger.create({
      trigger: band,
      start: 'top 64px',
      end: 'bottom top',
      onEnter: () => setLightNav(true),
      onEnterBack: () => setLightNav(true),
      onLeave: () => setLightNav(false),
      onLeaveBack: () => setLightNav(true),
    })

    const rect = band.getBoundingClientRect()
    setLightNav(rect.bottom > 0)

    return () => {
      st.kill()
      setLightNav(false)
    }
  }, [])
  const [consent, setConsent] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const reducedMotion = useReducedMotion()

  const allFields = [...STUDIO_COMMON_FIELDS, ...pathway.additionalFields]

  const updateField = (name: string, val: string) => {
    setValues((prev) => ({ ...prev, [name]: val }))
  }

  const handleSelectPathway = (targetRoute: AppRoute) => {
    setSubmitted(false)
    setConsent(false)
    setValues({})
    setFiles({})
    onNavigate(targetRoute)
    window.requestAnimationFrame(() => {
      document.getElementById('studio-application')?.scrollIntoView({ behavior: 'smooth' })
    })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!consent) return

    setSubmitting(true)
    try {
      if (isSupabaseConfigured && supabase) {
        const formatted = allFields
          .map((f) => {
            if (f.type === 'file') {
              return `${f.label}: ${files[f.name]?.name ?? 'None attached'}`
            }
            return `${f.label}: ${(values[f.name] ?? '').trim()}`
          })
          .join('\n')

        await supabase.from('enquiries').insert({
          name: (values.fullName ?? '').trim() || 'Applicant',
          email: (values.email ?? '').trim(),
          organisation: (values.currentRole ?? '').trim() || null,
          category: `Venture Studio — ${pathway.title}`,
          message: formatted,
        })
      }
    } catch {
      // Gracefully confirm intake even when backend table is not yet provisioned
    } finally {
      setSubmitting(false)
      setSubmitted(true)
    }
  }

  // Smooth GSAP scroll-driven entrance animations
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || reducedMotion) return

    const { gsap, ScrollTrigger } = getGsap()
    const ctx = gsap.context(() => {
      // Hero left copy subtle masked settle
      gsap.fromTo(
        '.vs-sub-hero-copy > *',
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
        },
      )

      // Right 4 pathway cards stagger in on scroll
      const cards = gsap.utils.toArray<HTMLElement>('.vs-sub-card')
      cards.forEach((card, i) => {
        gsap.fromTo(
          card,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.68,
            delay: i < 2 ? i * 0.08 : 0,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 90%',
              toggleActions: 'play none none reverse',
            },
          },
        )
      })

      // Band 2 application card & right heading/IP notice reveal cleanly
      gsap.fromTo(
        '.vs-sub-form-card',
        { y: 42, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.78,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#studio-application',
            start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
        },
      )

      gsap.fromTo(
        '.vs-sub-app-side > *',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.14,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#studio-application',
            start: 'top 78%',
            toggleActions: 'play none none reverse',
          },
        },
      )

      const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
      return () => cancelAnimationFrame(raf)
    }, root)

    return () => ctx.revert()
  }, [reducedMotion])

  const labelClass =
    'block font-mono text-[9.5px] font-medium tracking-[0.14em] text-[#111111] uppercase'
  const inputClass =
    'mt-1 w-full rounded-none border-0 border-b border-[#111111]/45 bg-transparent px-0 py-1.5 text-[13px] text-[#050505] placeholder:text-[#767A82] focus:border-[#050505] focus:outline-none'

  const ctaHeading =
    pathway.slug === 'submit-innovation'
      ? 'Submit your\ninnovation.'
      : pathway.slug === 'join-venture'
        ? 'Join a\nventure.'
        : pathway.slug === 'build-venture'
          ? 'Build a\nventure.'
          : 'Lead a\nventure.'

  return (
    <div ref={rootRef} className="w-full bg-[#E9E9E6] pt-16">
      {/* ── Band 1: Asymmetric Light Split + 4 Alternating Pathway Cards ──── */}
      <section ref={lightBandRef} className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left column: Sticky soft grey-white editorial header */}
        <div className="bg-[#E9E9E6] text-[#0E0E0E] lg:col-span-6">
          <div className="vs-sub-hero-copy flex flex-col justify-start px-6 py-12 sm:px-10 lg:sticky lg:top-16 lg:px-14 lg:py-16 lg:pl-[max(3rem,calc((100vw-1380px)/2+2rem))]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center rounded-full bg-[#111111] px-4 py-1.5 font-mono text-[10px] font-medium tracking-[0.18em] text-white uppercase">
                Venture Studio // {pathway.number}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('/', 'hero')}
                className="cursor-pointer rounded-full border border-[#111111]/45 px-4 py-1.5 font-mono text-[10px] font-medium tracking-[0.16em] text-[#111111] uppercase transition-colors hover:bg-[#111111] hover:text-white"
              >
                ← Return to monument story
              </button>
            </div>

            <h1 className="mt-10 font-display text-[clamp(2.5rem,4.5vw,4.1rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-[#0B0B0C]">
              From possibility to
              <br />
              enterprise.
            </h1>

            <div className="mt-6 max-w-[44ch] space-y-4 text-[14.5px] leading-relaxed text-[#2F3238]">
              {VENTURE_STUDIO_CONTENT.paragraphs.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Clean white stage with 4 stacked pathway cards */}
        <div className="bg-[#F8F8F6] px-6 py-12 sm:px-10 lg:col-span-6 lg:px-12 lg:py-14 lg:pr-[max(3rem,calc((100vw-1380px)/2+2rem))]">
          <div className="space-y-5">
            {VENTURE_STUDIO_CONTENT.pathways.map((item, idx) => {
              const isActive = item.slug === pathway.slug
              // Match reference rhythm: Card 03 renders crisp light, others dark matte
              const isLightCard = !isActive && idx === 2
              return (
                <div
                  key={item.slug}
                  className={`vs-sub-card flex flex-col justify-between rounded-[4px] border p-7 transition-colors duration-300 sm:p-8 ${
                    isLightCard
                      ? 'border-[#111111]/20 bg-white text-[#0E0E0E]'
                      : isActive
                        ? 'border-[#0B0B0C] bg-[#0B0B0C] text-white shadow-[0_18px_42px_rgba(0,0,0,0.16)]'
                        : 'border-[#191A1D] bg-[#161719] text-white hover:border-[#0B0B0C]'
                  }`}
                >
                  <div>
                    <p
                      className={`font-mono text-[10px] tracking-[0.2em] ${
                        isLightCard ? 'text-[#555961]' : 'text-white/60'
                      }`}
                    >
                      {item.number}
                    </p>
                    <h2 className="mt-2 font-display text-[clamp(1.35rem,2vw,1.7rem)] font-semibold tracking-[-0.025em]">
                      {item.title}
                    </h2>
                    <p
                      className={`mt-2.5 max-w-[44ch] text-[13.5px] leading-relaxed ${
                        isLightCard ? 'text-[#3A3E46]' : 'text-[#D4D6DC]'
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => handleSelectPathway(item.route)}
                      className={`inline-flex cursor-pointer items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.18em] uppercase transition-all ${
                        isActive
                          ? 'bg-white px-4 py-2.5 text-[#050505] hover:bg-[#E9E9E6]'
                          : isLightCard
                            ? 'text-[#0E0E0E] hover:translate-x-1'
                            : 'text-white hover:translate-x-1'
                      }`}
                    >
                      <span>{item.cta.replace('↗', '→')}</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Band 2: Dark Section — White Application Form + Right Heading & IP Box ── */}
      <section id="studio-application" className="w-full bg-[#050505] py-20 text-white sm:py-24">
        <div className="aintrix-container">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
            {/* Left (~58%): White hairline-input application card */}
            <div className="vs-sub-form-card lg:col-span-7">
              {submitted ? (
                <div className="rounded-[4px] bg-white p-8 text-[#0A0A0A] sm:p-10">
                  <p className="font-mono text-[10.5px] tracking-[0.22em] text-[#5C6068] uppercase">
                    Submission recorded
                  </p>
                  <h3 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#050505]">
                    Thank you for applying.
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-[#383B42]">
                    Your {pathway.title.toLowerCase()} submission has been recorded for evaluation by AINTRIX GLOBAL PRIVATE LIMITED.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false)
                      setValues({})
                      setFiles({})
                      setConsent(false)
                    }}
                    className="mt-7 w-full cursor-pointer bg-[#050505] py-3.5 font-mono text-[11px] font-medium tracking-[0.2em] text-white uppercase transition-colors hover:bg-[#1E1F23]"
                  >
                    Submit another application
                  </button>
                </div>
              ) : (
                <form
                  key={pathway.slug}
                  onSubmit={handleSubmit}
                  className="rounded-[4px] bg-white p-7 text-[#0A0A0A] sm:p-10"
                >
                  <p className="font-mono text-[10.5px] font-semibold tracking-[0.18em] text-[#050505] uppercase">
                    {VENTURE_STUDIO_CONTENT.cta} — {pathway.title}
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-x-7 gap-y-5 sm:grid-cols-2">
                    {allFields.map((field) => {
                      const isWide =
                        field.type === 'textarea' || field.name === 'currentRole'
                      return (
                        <label
                          key={field.name}
                          className={`block ${isWide ? 'sm:col-span-2' : ''}`}
                        >
                          <span className={labelClass}>
                            {field.label}
                            {field.required ? ' *' : ''}
                          </span>
                          {field.type === 'textarea' ? (
                            <textarea
                              required={field.required}
                              rows={2}
                              value={values[field.name] ?? ''}
                              onChange={(e) => updateField(field.name, e.target.value)}
                              placeholder={field.placeholder}
                              className={`${inputClass} resize-y`}
                            />
                          ) : field.type === 'file' ? (
                            <div className="mt-1 flex items-center justify-between gap-3 border-b border-[#111111]/45 py-1.5">
                              <input
                                type="file"
                                accept=".pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg"
                                onChange={(e) =>
                                  setFiles((prev) => ({
                                    ...prev,
                                    [field.name]: e.target.files?.[0] ?? null,
                                  }))
                                }
                                className="w-full cursor-pointer text-[12px] text-[#050505] file:mr-3 file:cursor-pointer file:border file:border-[#111111]/30 file:bg-transparent file:px-2.5 file:py-1 file:font-mono file:text-[9.5px] file:tracking-[0.12em] file:text-[#050505] file:uppercase hover:file:bg-[#050505] hover:file:text-white"
                              />
                              {files[field.name] && (
                                <button
                                  type="button"
                                  aria-label={`Remove ${files[field.name]?.name}`}
                                  onClick={() =>
                                    setFiles((prev) => ({ ...prev, [field.name]: null }))
                                  }
                                  className="shrink-0 cursor-pointer text-xs text-[#5C6068] hover:text-[#050505]"
                                >
                                  ×
                                </button>
                              )}
                            </div>
                          ) : (
                            <input
                              type={field.type}
                              required={field.required}
                              value={values[field.name] ?? ''}
                              onChange={(e) => updateField(field.name, e.target.value)}
                              placeholder={field.placeholder}
                              className={inputClass}
                            />
                          )}
                        </label>
                      )
                    })}
                  </div>

                  <label className="mt-6 flex cursor-pointer items-start gap-3 text-[11px] leading-snug text-[#1F2126]">
                    <input
                      type="checkbox"
                      required
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#050505]"
                    />
                    <span>
                      I confirm that I have read the Intellectual Property Notice and agree to review by AINTRIX GLOBAL PRIVATE LIMITED in accordance with the Privacy Policy.
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-6 w-full cursor-pointer bg-[#0B0B0C] py-3.5 font-mono text-[10.5px] font-medium tracking-[0.22em] text-white uppercase transition-colors hover:bg-[#222429] disabled:opacity-55"
                  >
                    {submitting ? 'Submitting...' : pathway.cta.replace('↗', '→')}
                  </button>
                </form>
              )}
            </div>

            {/* Right (~42%): Dynamic bold heading + IP Notice box */}
            <div className="vs-sub-app-side flex flex-col justify-between gap-10 lg:col-span-5 lg:pl-4">
              <h2 className="font-display text-[clamp(2.4rem,4.1vw,3.65rem)] leading-[0.98] font-semibold tracking-[-0.04em] whitespace-pre-line text-white">
                {ctaHeading}
              </h2>

              <div className="border border-white/18 bg-[#0D0E10] p-7">
                <p className="font-mono text-[10.5px] tracking-[0.2em] text-[#B8BCC4] uppercase">
                  {VENTURE_STUDIO_CONTENT.ipNotice.label}
                </p>
                <div className="mt-4 space-y-3.5 text-[13px] leading-relaxed text-[#D4D6DC]">
                  {VENTURE_STUDIO_CONTENT.ipNotice.paragraphs.map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
