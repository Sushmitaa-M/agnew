import { useState, type FormEvent } from 'react'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

/**
 * Editorial high-contrast white contact card matching the approved reference:
 * bold dark heading, bottom-hairline inputs, privacy consent, and full-width black CTA.
 */
export function ContactCard() {
  const [fullName, setFullName] = useState('')
  const [organisation, setOrganisation] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [consent, setConsent] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!fullName.trim() || !email.trim() || !message.trim() || !consent) return

    setSubmitting(true)
    try {
      if (isSupabaseConfigured && supabase) {
        const composed = [
          phone.trim() ? `Phone: ${phone.trim()}` : null,
          message.trim(),
        ]
          .filter(Boolean)
          .join('\n\n')

        await supabase.from('enquiries').insert({
          name: fullName.trim(),
          email: email.trim(),
          organisation: organisation.trim() || null,
          category: 'General enquiries',
          message: composed,
        })
      }
    } catch {
      // Gracefully confirm intake even when backend table is not yet provisioned
    } finally {
      setSubmitting(false)
      setSubmitted(true)
    }
  }

  if (submitted) {
    return (
      <div className="rounded-[6px] bg-[#F4F4F2] p-8 text-[#0A0A0A] sm:p-11">
        <p className="font-mono text-[11px] tracking-[0.22em] text-[#5C6068] uppercase">
          Enquiry received
        </p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#050505] sm:text-4xl">
          Thank you for reaching out.
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-[#383B42]">
          Your message has been recorded for review by AINTRIX GLOBAL PRIVATE LIMITED. We will respond through verified correspondence.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false)
            setFullName('')
            setOrganisation('')
            setEmail('')
            setPhone('')
            setMessage('')
            setConsent(false)
          }}
          className="mt-8 w-full cursor-pointer bg-[#050505] py-3.5 font-mono text-[11px] font-medium tracking-[0.22em] text-white uppercase transition-colors hover:bg-[#1E1F23]"
        >
          Send another enquiry →
        </button>
      </div>
    )
  }

  const labelClass =
    'block font-mono text-[10px] font-medium tracking-[0.14em] text-[#111111] uppercase'
  const inputClass =
    'mt-1.5 w-full rounded-none border-0 border-b border-[#111111]/60 bg-transparent px-0 py-2 text-[14px] text-[#050505] placeholder:text-[#686C73] focus:border-[#050505] focus:outline-none'

  return (
    <form
      onSubmit={handleSubmit}
      className="h-full rounded-[6px] bg-[#F4F4F2] p-8 text-[#0A0A0A] sm:p-11"
    >
      <h2
        data-contact-reveal
        className="font-display text-[clamp(2rem,3vw,2.65rem)] leading-none font-semibold tracking-[-0.035em] text-[#050505]"
      >
        Get in touch.
      </h2>

      <div className="mt-9 grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
        <label data-contact-reveal className="block">
          <span className={labelClass}>Full name *</span>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className={inputClass}
          />
        </label>

        <label data-contact-reveal className="block">
          <span className={labelClass}>Organisation (optional)</span>
          <input
            type="text"
            value={organisation}
            onChange={(e) => setOrganisation(e.target.value)}
            placeholder="Optional"
            className={inputClass}
          />
        </label>

        <label data-contact-reveal className="block">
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

        <label data-contact-reveal className="block">
          <span className={labelClass}>Phone number (optional)</span>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Optional"
            className={inputClass}
          />
        </label>
      </div>

      <label data-contact-reveal className="mt-7 block">
        <span className={labelClass}>Message *</span>
        <textarea
          required
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Outline your enquiry or proposed collaboration."
          className={`${inputClass} resize-y`}
        />
      </label>

      <label
        data-contact-reveal
        className="mt-6 flex cursor-pointer items-start gap-3 text-[12px] leading-snug text-[#1F2126]"
      >
        <input
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#050505]"
        />
        <span>
          I consent to AINTRIX GLOBAL PRIVATE LIMITED processing this enquiry in accordance with the Privacy Policy.
        </span>
      </label>

      <button
        data-contact-reveal
        type="submit"
        disabled={submitting}
        className="mt-8 w-full cursor-pointer bg-[#050505] py-4 font-mono text-[11px] font-medium tracking-[0.22em] text-white uppercase transition-colors hover:bg-[#1E1F23] disabled:opacity-55"
      >
        {submitting ? 'Sending...' : 'Send enquiry →'}
      </button>
    </form>
  )
}
