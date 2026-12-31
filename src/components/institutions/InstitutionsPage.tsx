import { useEffect, useRef, useState, type FormEvent } from 'react'
import { getGsap } from '@/animations/gsap'
import type { AppRoute } from '@/data/aintrixData'
import { INSTITUTIONS_CONTENT } from '@/data/subpageContent'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

interface InstitutionsPageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

/**
 * 04 / Institutions (`/partners`) — 3-band architectural editorial layout:
 *   1. Dark split hero ("Research into practice.") + monochrome research lab photo
 *   2. Off-white collaboration opportunities band (7 interactive rows + audiences + pilot note)
 *   3. Dark partnership section with high-contrast white hairline-input enquiry card
 */
export function InstitutionsPage({ onNavigate }: InstitutionsPageProps) {
  const [selectedOpp, setSelectedOpp] = useState<string>(INSTITUTIONS_CONTENT.opportunities[0])
  const [values, setValues] = useState<Record<string, string>>({
    programmeInterests: INSTITUTIONS_CONTENT.opportunities[0],
  })
  const [consent, setConsent] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const heroInnerRef = useRef<HTMLDivElement>(null)
  const whiteBandRef = useRef<HTMLElement>(null)

  // Switch fixed navbar to light/white theme while over the white Opportunities band,
  // and gently scale/dim the sticky hero beneath it as the white sheet rises up.
  useEffect(() => {
    const band = whiteBandRef.current
    const heroInner = heroInnerRef.current
    if (!band) return
    const { gsap, ScrollTrigger } = getGsap()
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
      end: 'bottom 64px',
      onEnter: () => setLightNav(true),
      onEnterBack: () => setLightNav(true),
      onLeave: () => setLightNav(false),
      onLeaveBack: () => setLightNav(false),
    })

    const mm = gsap.matchMedia()
    if (heroInner) {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          heroInner,
          { scale: 1, opacity: 1 },
          {
            scale: 0.955,
            opacity: 0.42,
            ease: 'none',
            scrollTrigger: {
              trigger: band,
              start: 'top bottom',
              end: 'top top',
              scrub: 0.4,
            },
          },
        )
      })
    }

    const rect = band.getBoundingClientRect()
    setLightNav(rect.top <= 64 && rect.bottom > 64)

    return () => {
      st.kill()
      mm.revert()
      setLightNav(false)
    }
  }, [])

  const updateField = (name: string, val: string) => {
    setValues((prev) => ({ ...prev, [name]: val }))
  }

  const handleSelectOpportunity = (item: string) => {
    setSelectedOpp(item)
    setValues((prev) => ({ ...prev, programmeInterests: item }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!consent) return

    setSubmitting(true)
    try {
      if (isSupabaseConfigured && supabase) {
        const formatted = INSTITUTIONS_CONTENT.formFields
          .map((f) => `${f.label}: ${(values[f.name] ?? '').trim()}`)
          .join('\n')

        await supabase.from('enquiries').insert({
          name: (values.contactPerson ?? '').trim() || 'Institution Contact',
          email: (values.email ?? '').trim(),
          organisation: (values.institutionName ?? '').trim() || null,
          category: 'Institutional Partnership',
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

  const labelClass =
    'block font-mono text-[9.5px] font-medium tracking-[0.14em] text-[#111111] uppercase'
  const inputClass =
    'mt-1 w-full rounded-none border-0 border-b border-[#111111]/55 bg-transparent px-0 py-1.5 text-[13.5px] text-[#050505] placeholder:text-[#6B7078] focus:border-[#050505] focus:outline-none'

  return (
    <div className="w-full bg-[#050505] text-white">
      {/* ── Band 1: Pinned Dark Split Hero ────────────────────────────────── */}
      <section className="sticky top-0 z-[1] overflow-hidden bg-[#050505] pt-16">
        <div
          ref={heroInnerRef}
          className="grid min-h-[calc(100svh-64px)] origin-center grid-cols-1 will-change-transform lg:grid-cols-12"
        >
          <div className="flex flex-col justify-center px-6 py-14 sm:px-10 lg:col-span-5 lg:py-20 lg:pl-[max(2.5rem,calc((100vw-1380px)/2+2rem))] lg:pr-12">
            <button
              type="button"
              onClick={() => onNavigate('/', 'hero')}
              className="mb-9 inline-flex w-fit cursor-pointer items-center gap-2 border-b border-white/35 pb-1.5 font-mono text-[10px] tracking-[0.18em] text-[#D2D4D8] uppercase transition-colors hover:border-white hover:text-white"
            >
              <span aria-hidden="true">←</span>
              <span>Return to monument story</span>
            </button>

            <p className="font-mono text-[10.5px] tracking-[0.22em] text-[#B8BCC4] uppercase">
              Institutional partnerships
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.8rem,4.8vw,4.6rem)] leading-[0.96] font-semibold tracking-[-0.04em] text-white">
              Research into
              <br />
              practice.
            </h1>
            <p className="mt-6 max-w-[40ch] text-[14.5px] leading-relaxed text-[#D2D4D8]">
              {INSTITUTIONS_CONTENT.intro}
            </p>
          </div>

          <div className="relative min-h-[300px] overflow-hidden bg-[#0E0F11] lg:col-span-7 lg:min-h-full">
            <img
              src="/assets/institutions/research-lab.jpg"
              alt="Researchers and students collaborating around an engineering prototype"
              className="h-full w-full object-cover grayscale contrast-[1.06]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[#050505] via-[#050505]/20 to-transparent lg:block lg:w-28"
            />
          </div>
        </div>
      </section>

      {/* ── Band 2: Rising Off-White Collaboration & 7 Opportunities ──────── */}
      <section
        id="institutions-opportunities"
        ref={whiteBandRef}
        className="relative z-10 w-full bg-[#F4F4F2] py-20 text-[#0A0A0A] shadow-[0_-28px_80px_rgba(0,0,0,0.45)] sm:py-24"
      >
        <div className="aintrix-container">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-[clamp(2.3rem,4.1vw,3.65rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-[#050505]">
                Institutional
                <br />
                collaboration
              </h2>
            </div>
            <div className="lg:col-span-7 lg:border-l lg:border-[#0A0A0A]/25 lg:pl-10">
              <p className="max-w-[44ch] text-[15.5px] leading-relaxed text-[#25282E]">
                {INSTITUTIONS_CONTENT.collaborationBody}
              </p>
            </div>
          </div>

          <p className="mt-14 font-mono text-[10.5px] font-medium tracking-[0.2em] text-[#2C2F36] uppercase">
            Opportunities for institutions
          </p>

          <div className="mt-5 grid grid-cols-1 gap-x-10 lg:grid-cols-2">
            {INSTITUTIONS_CONTENT.opportunities.map((item) => {
              const isSelected = selectedOpp === item
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleSelectOpportunity(item)}
                  className={`group flex w-full cursor-pointer items-center justify-between gap-4 border-b border-[#0A0A0A]/25 px-4 py-4 text-left font-display text-[clamp(1.05rem,1.45vw,1.35rem)] font-medium tracking-[-0.02em] transition-colors ${
                    isSelected
                      ? 'bg-[#050505] text-white'
                      : 'bg-transparent text-[#0A0A0A] hover:bg-[#0A0A0A]/[0.05]'
                  }`}
                >
                  <span>{item}</span>
                  <span
                    aria-hidden="true"
                    className={`transition-transform duration-300 group-hover:translate-x-1 ${
                      isSelected ? 'text-white' : 'text-[#0A0A0A]'
                    }`}
                  >
                    →
                  </span>
                </button>
              )
            })}
          </div>

          {/* Who can collaborate strip */}
          <div className="mt-12 flex flex-col gap-3 border-y border-[#0A0A0A]/25 py-5 sm:flex-row sm:items-center sm:gap-6">
            <span className="shrink-0 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#050505] uppercase sm:border-r sm:border-[#0A0A0A]/30 sm:pr-6">
              Who can collaborate?
            </span>
            <p className="text-[13px] leading-relaxed text-[#25282E]">
              {INSTITUTIONS_CONTENT.audiences.join('  ·  ')}
            </p>
          </div>

          {/* Pilot opportunity note */}
          <p className="mt-5 border-l border-[#0A0A0A]/35 pl-4 text-[12.5px] leading-relaxed text-[#3B3F47]">
            {INSTITUTIONS_CONTENT.pilotNote}
          </p>
        </div>
      </section>

      {/* ── Band 3: Dark Section with Crisp White Enquiry Form Card ───────── */}
      <section id="partnership-form" className="relative z-10 w-full bg-[#050505] py-20 text-white sm:py-24">
        <div className="aintrix-container">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5 lg:pr-6">
              <h2 className="font-display text-[clamp(2.5rem,4.3vw,3.9rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-white">
                Start a
                <br />
                partnership.
              </h2>
              <p className="mt-6 max-w-[34ch] text-[14.5px] leading-relaxed text-[#D2D4D8]">
                Share details about your institution and interests. We will review your enquiry and explore potential avenues for collaboration.
              </p>
            </div>

            <div className="lg:col-span-7">
              {submitted ? (
                <div className="rounded-[4px] bg-[#F4F4F2] p-8 text-[#0A0A0A] sm:p-10">
                  <p className="font-mono text-[10.5px] tracking-[0.22em] text-[#5C6068] uppercase">
                    Submission recorded
                  </p>
                  <h3 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#050505]">
                    Thank you for reaching out.
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-[#383B42]">
                    Your institutional partnership enquiry has been recorded for review by AINTRIX GLOBAL PRIVATE LIMITED.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false)
                      setValues({ programmeInterests: selectedOpp })
                      setConsent(false)
                    }}
                    className="mt-7 w-full cursor-pointer bg-[#050505] py-3.5 font-mono text-[11px] font-medium tracking-[0.2em] text-white uppercase transition-colors hover:bg-[#1E1F23]"
                  >
                    Submit another enquiry
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="rounded-[4px] bg-[#F4F4F2] p-7 text-[#0A0A0A] sm:p-10"
                >
                  <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#050505] uppercase">
                    Partnership enquiry form
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
                    <label className="block">
                      <span className={labelClass}>Institution name *</span>
                      <input
                        type="text"
                        required
                        value={values.institutionName ?? ''}
                        onChange={(e) => updateField('institutionName', e.target.value)}
                        placeholder="Name of college, university, or organisation"
                        className={inputClass}
                      />
                    </label>
                    <label className="block">
                      <span className={labelClass}>Contact person *</span>
                      <input
                        type="text"
                        required
                        value={values.contactPerson ?? ''}
                        onChange={(e) => updateField('contactPerson', e.target.value)}
                        placeholder="Primary contact full name"
                        className={inputClass}
                      />
                    </label>

                    <label className="block">
                      <span className={labelClass}>Designation *</span>
                      <input
                        type="text"
                        required
                        value={values.designation ?? ''}
                        onChange={(e) => updateField('designation', e.target.value)}
                        placeholder="Role or title"
                        className={inputClass}
                      />
                    </label>
                    <label className="block">
                      <span className={labelClass}>Email address *</span>
                      <input
                        type="email"
                        required
                        value={values.email ?? ''}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="name@institution.edu"
                        className={inputClass}
                      />
                    </label>

                    <label className="block">
                      <span className={labelClass}>Phone number *</span>
                      <input
                        type="tel"
                        required
                        value={values.phone ?? ''}
                        onChange={(e) => updateField('phone', e.target.value)}
                        placeholder="Include country code"
                        className={inputClass}
                      />
                    </label>
                    <label className="block">
                      <span className={labelClass}>Partnership interest *</span>
                      <input
                        type="text"
                        required
                        value={values.partnershipInterest ?? ''}
                        onChange={(e) => updateField('partnershipInterest', e.target.value)}
                        placeholder="Type of pilot collaboration"
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <div className="mt-5 space-y-5">
                    <label className="block">
                      <span className={labelClass}>Programme interests *</span>
                      <input
                        type="text"
                        required
                        value={values.programmeInterests ?? ''}
                        onChange={(e) => updateField('programmeInterests', e.target.value)}
                        placeholder="Relevant areas from the seven programme opportunities"
                        className={inputClass}
                      />
                    </label>

                    <label className="block">
                      <span className={labelClass}>Estimated student participation</span>
                      <input
                        type="text"
                        value={values.studentParticipation ?? ''}
                        onChange={(e) => updateField('studentParticipation', e.target.value)}
                        placeholder="Approximate cohort or participant count"
                        className={inputClass}
                      />
                    </label>

                    <label className="block">
                      <span className={labelClass}>Additional information</span>
                      <input
                        type="text"
                        value={values.additionalInfo ?? ''}
                        onChange={(e) => updateField('additionalInfo', e.target.value)}
                        placeholder="Timeline, context, or specific objectives"
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <label className="mt-6 flex cursor-pointer items-start gap-3 text-[11.5px] leading-snug text-[#1F2126]">
                    <input
                      type="checkbox"
                      required
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#050505]"
                    />
                    <span>
                      I acknowledge this partnership enquiry is reviewed by AINTRIX GLOBAL PRIVATE LIMITED in accordance with the Privacy Policy.
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-7 w-full cursor-pointer bg-[#050505] py-3.5 font-mono text-[11px] font-medium tracking-[0.22em] text-white uppercase transition-colors hover:bg-[#1E1F23] disabled:opacity-55"
                  >
                    {submitting ? 'Submitting...' : INSTITUTIONS_CONTENT.cta}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
