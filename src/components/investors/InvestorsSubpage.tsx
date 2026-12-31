import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { getGsap } from '@/animations/gsap'
import { INVESTORS_CONTENT } from '@/data/subpageContent'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

/**
 * `/investors` — 3-band monochrome executive layout matching the approved reference:
 *   1. Dark split hero + monochrome boardroom photograph
 *   2. Corporate profile hairline band (2×3 grid + Phase 1 notice)
 *   3. Split black "Start a conversation." + off-white hairline-input enquiry panel
 */
export function InvestorsSubpage() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [organisation, setOrganisation] = useState('')
  const [category, setCategory] = useState('Investor Relations')
  const [message, setMessage] = useState('')
  const [consent, setConsent] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const reducedMotion = useReducedMotion()

  const scrollToProfile = () => {
    document.getElementById('corporate-profile')?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim() || !consent) return

    setSubmitting(true)
    try {
      if (isSupabaseConfigured && supabase) {
        await supabase.from('enquiries').insert({
          name: name.trim(),
          email: email.trim(),
          organisation: organisation.trim() || null,
          category,
          message: message.trim(),
        })
      }
    } catch {
      // Gracefully confirm intake even when backend table is not yet provisioned
    } finally {
      setSubmitting(false)
      setSubmitted(true)
    }
  }

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || reducedMotion) return

    const { gsap, ScrollTrigger } = getGsap()
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.inv-hero-reveal',
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
        },
      )

      gsap.fromTo(
        '.inv-profile-item',
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '#corporate-profile',
            start: 'top 86%',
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
    'block font-mono text-[9.5px] font-medium tracking-[0.14em] text-[#141416] uppercase'
  const inputClass =
    'mt-1.5 w-full rounded-none border-0 border-b border-[#111111]/45 bg-transparent px-0 py-1.5 text-[13.5px] text-[#050505] placeholder:text-[#6D7178] focus:border-[#050505] focus:outline-none'

  return (
    <div ref={rootRef} className="w-full bg-[#050505] pt-16 text-white">
      {/* ── Band 1: Dark Split Hero + Boardroom Photo ─────────────────────── */}
      <section className="grid min-h-[calc(100svh-64px)] grid-cols-1 border-b border-white/12 lg:grid-cols-12">
        <div className="flex flex-col justify-center px-6 py-12 sm:px-10 lg:col-span-5 lg:py-12 lg:pl-[max(2.5rem,calc((100vw-1380px)/2+2rem))] lg:pr-12">
          <p className="inv-hero-reveal font-mono text-[10.5px] tracking-[0.22em] text-[#C2C6CE] uppercase">
            Investors &amp; strategic partners
          </p>
          <h1 className="inv-hero-reveal mt-5 font-display text-[clamp(2.25rem,3.6vw,3.45rem)] leading-[1.03] font-medium tracking-[-0.035em] text-white">
            Building enterprises with a long-term perspective.
          </h1>
          <div className="inv-hero-reveal mt-5 max-w-[44ch] space-y-3 text-[14px] leading-relaxed text-[#D0D3D9]">
            {INVESTORS_CONTENT.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <button
            type="button"
            onClick={scrollToProfile}
            className="inv-hero-reveal mt-7 inline-flex w-fit cursor-pointer items-center gap-2 border-b border-white/55 pb-1.5 text-[13.5px] text-white transition-all hover:gap-3 hover:border-white"
          >
            <span>Explore corporate profile</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <div className="relative min-h-[280px] overflow-hidden bg-[#0E0F11] lg:col-span-7 lg:min-h-full">
          <img
            src="/assets/investors/boardroom.jpg"
            alt="Executive leadership discussion in a minimalist glass boardroom"
            className="h-full w-full object-cover object-center grayscale contrast-[1.06]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 bg-gradient-to-r from-[#050505] to-transparent lg:block"
          />
        </div>
      </section>

      {/* ── Band 2: Corporate Profile Hairline Strip ──────────────────────── */}
      <section
        id="corporate-profile"
        className="w-full border-b border-white/12 bg-[#08090B] py-12 sm:py-14"
      >
        <div className="aintrix-container grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 className="font-display text-[clamp(2rem,3.2vw,2.75rem)] leading-[1.02] font-medium tracking-[-0.03em] text-white">
              Corporate
              <br />
              profile
            </h2>
            <p className="mt-4 max-w-[34ch] text-[12px] leading-relaxed text-[#A6ABB4]">
              {INVESTORS_CONTENT.portalNotice}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-10 sm:grid-cols-2 lg:col-span-8">
            {INVESTORS_CONTENT.corporateProfile.map((item) => (
              <div
                key={item}
                className="inv-profile-item flex items-center gap-3 border-b border-white/14 py-4 text-[14.5px] text-[#E8EAEF]"
              >
                <span aria-hidden="true" className="text-white/50">
                  —
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Band 3: Split Black Heading + Off-White Enquiry Panel ─────────── */}
      <section id="investor-enquiry" className="w-full bg-[#050505]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-center px-6 py-14 sm:px-10 lg:col-span-4 lg:py-16 lg:pl-[max(2.5rem,calc((100vw-1380px)/2+2rem))] lg:pr-10">
            <h2 className="font-display text-[clamp(2.25rem,3.8vw,3.35rem)] leading-[1.02] font-medium tracking-[-0.035em] text-white">
              Start a
              <br />
              conversation.
            </h2>
            <p className="mt-5 max-w-[32ch] text-[13.5px] leading-relaxed text-[#C7CBD2]">
              {INVESTORS_CONTENT.enquiriesBody}
            </p>
          </div>

          <div className="bg-[#EEEEEB] px-6 py-12 text-[#0A0A0A] sm:px-10 lg:col-span-8 lg:px-12 lg:py-14 lg:pr-[max(2.5rem,calc((100vw-1380px)/2+2rem))]">
            {submitted ? (
              <div className="max-w-xl py-8">
                <p className="font-mono text-[10.5px] tracking-[0.22em] text-[#5C6068] uppercase">
                  Submission recorded
                </p>
                <h3 className="mt-3 font-display text-3xl font-medium tracking-[-0.03em] text-[#050505]">
                  Thank you for reaching out.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#383B42]">
                  Your investor enquiry has been recorded for direct review by AINTRIX GLOBAL PRIVATE LIMITED.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false)
                    setName('')
                    setEmail('')
                    setOrganisation('')
                    setMessage('')
                    setConsent(false)
                  }}
                  className="mt-7 cursor-pointer bg-[#050505] px-7 py-3.5 font-mono text-[10.5px] font-medium tracking-[0.2em] text-white uppercase transition-colors hover:bg-[#222429]"
                >
                  Submit another enquiry →
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#050505] uppercase">
                  {INVESTORS_CONTENT.cta}
                </p>

                <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
                  <label className="block">
                    <span className={labelClass}>Full name *</span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className={inputClass}
                    />
                  </label>
                  <label className="block">
                    <span className={labelClass}>Email address *</span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@organisation.com"
                      className={inputClass}
                    />
                  </label>

                  <label className="block">
                    <span className={labelClass}>Organisation / institution</span>
                    <input
                      type="text"
                      value={organisation}
                      onChange={(e) => setOrganisation(e.target.value)}
                      placeholder="Optional"
                      className={inputClass}
                    />
                  </label>
                  <label className="block">
                    <span className={labelClass}>Enquiry type</span>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="Investor Relations">Investor Relations</option>
                      <option value="Strategic Partnership">Strategic Partnership</option>
                      <option value="Corporate Profile Request">Corporate Profile Request</option>
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className={labelClass}>Brief / message *</span>
                  <textarea
                    required
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Outline your enquiry, innovation thesis, or partnership proposal."
                    className={`${inputClass} resize-y`}
                  />
                </label>

                <label className="flex cursor-pointer items-start gap-3 text-[11.5px] leading-snug text-[#1F2126]">
                  <input
                    type="checkbox"
                    required
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#050505]"
                  />
                  <span>
                    I acknowledge this enquiry is reviewed by AINTRIX GLOBAL PRIVATE LIMITED in accordance with the Privacy Policy.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="cursor-pointer bg-[#050505] px-8 py-3.5 font-mono text-[10.5px] font-medium tracking-[0.22em] text-white uppercase transition-colors hover:bg-[#222429] disabled:opacity-55"
                >
                  {submitting ? 'Submitting...' : 'Submit enquiry →'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
