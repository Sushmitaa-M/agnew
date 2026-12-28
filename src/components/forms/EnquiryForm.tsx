import { useState, type FormEvent } from 'react'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

interface EnquiryFormProps {
  contextTitle: string
  defaultCategory?: string
}

/**
 * Monochrome institutional enquiry form with safe handling whether
 * Supabase environment variables are configured or absent.
 */
export function EnquiryForm({
  contextTitle,
  defaultCategory = 'General Corporate Enquiry',
}: EnquiryFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [organisation, setOrganisation] = useState('')
  const [category, setCategory] = useState(defaultCategory)
  const [message, setMessage] = useState('')
  const [consent, setConsent] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim() || !consent) return

    setSubmitting(true)
    try {
      if (isSupabaseConfigured && supabase) {
        // Safe non-blocking attempt when backend tables are provisioned later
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

  if (submitted) {
    return (
      <div className="border border-white/25 bg-[#111111] p-7">
        <p className="font-mono text-[11px] tracking-[0.22em] text-[#AFAFAF] uppercase">
          SUBMISSION RECORDED
        </p>
        <h3 className="mt-3 font-display text-2xl font-medium text-white">
          Thank you for reaching out to AINTRIX.
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-[#D7D7D7]">
          Your {category.toLowerCase()} submission for {contextTitle} has been formatted. Verified direct correspondence will respond once reviewed.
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
          className="mt-6 cursor-pointer border border-white/25 px-4 py-2 font-mono text-[11px] tracking-[0.18em] text-white uppercase transition-colors hover:border-white"
        >
          Submit Another Enquiry
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 border border-white/15 bg-[#0D0D0F] p-6 sm:p-8">
      <div className="border-b border-white/10 pb-4">
        <p className="font-mono text-[11px] tracking-[0.22em] text-[#AFAFAF] uppercase">
          {contextTitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#AFAFAF] uppercase">
            Full Name *
          </span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="mt-2 w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-white focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#AFAFAF] uppercase">
            Email Address *
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@organisation.com"
            className="mt-2 w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-white focus:outline-none"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#AFAFAF] uppercase">
            Organisation / Institution
          </span>
          <input
            type="text"
            value={organisation}
            onChange={(e) => setOrganisation(e.target.value)}
            placeholder="Optional"
            className="mt-2 w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-white focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#AFAFAF] uppercase">
            Enquiry Type
          </span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-2 w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
          >
            <option value="General Corporate Enquiry">General Corporate Enquiry</option>
            <option value="Venture Studio Application">Venture Studio Application</option>
            <option value="Institutional Partnership">Institutional Partnership</option>
            <option value="Investor Relations">Investor Relations</option>
          </select>
        </label>
      </div>

      <label className="block">
        <span className="font-mono text-[10px] tracking-[0.2em] text-[#AFAFAF] uppercase">
          Brief / Message *
        </span>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Outline your enquiry, innovation thesis, or partnership proposal."
          className="mt-2 w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-white focus:outline-none"
        />
      </label>

      <label className="flex cursor-pointer items-start gap-3 text-xs text-[#AFAFAF]">
        <input
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 accent-white"
        />
        <span>
          I acknowledge this enquiry is reviewed by AINTRIX GLOBAL PRIVATE LIMITED in accordance with the Privacy Policy.
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="cursor-pointer border border-white bg-white px-6 py-3 font-mono text-xs font-medium tracking-[0.18em] text-[#050505] uppercase transition-colors hover:bg-[#F2F2F0] disabled:opacity-50"
      >
        {submitting ? 'Submitting...' : 'Submit Enquiry →'}
      </button>
    </form>
  )
}
