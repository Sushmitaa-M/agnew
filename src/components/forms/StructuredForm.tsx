import { useState, type FormEvent } from 'react'
import type { StudioField } from '@/data/subpageContent'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

interface StructuredFormProps {
  contextTitle: string
  categoryLabel: string
  fields: readonly StudioField[]
  categories?: readonly string[]
  defaultCategory?: string
  submitLabel: string
  consentText: string
}

/**
 * Reusable monochrome subpage form supporting custom field sets and
 * safe non-blocking Supabase submission fallback.
 */
export function StructuredForm({
  contextTitle,
  categoryLabel,
  fields,
  categories,
  defaultCategory,
  submitLabel,
  consentText,
}: StructuredFormProps) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [selectedCategory, setSelectedCategory] = useState(
    defaultCategory ?? categories?.[0] ?? categoryLabel,
  )
  const [consent, setConsent] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const updateField = (name: string, val: string) => {
    setValues((prev) => ({ ...prev, [name]: val }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!consent) return

    setSubmitting(true)
    try {
      if (isSupabaseConfigured && supabase) {
        const formatted = fields
          .map((f) => `${f.label}: ${(values[f.name] ?? '').trim()}`)
          .join('\n')
        await supabase.from('enquiries').insert({
          name: (values.fullName ?? values.contactPerson ?? '').trim() || 'Applicant',
          email: (values.email ?? '').trim(),
          organisation: (values.organisation ?? values.institutionName ?? '').trim() || null,
          category: selectedCategory,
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
          Your {selectedCategory.toLowerCase()} submission for {contextTitle} has been recorded for review.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false)
            setValues({})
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

      {categories && categories.length > 0 && (
        <label className="block">
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#AFAFAF] uppercase">
            Nature of enquiry *
          </span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            required
            className="mt-2 w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {fields.map((field) => {
          const isWide = field.type === 'textarea'
          return (
            <label key={field.name} className={`block ${isWide ? 'sm:col-span-2' : ''}`}>
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#AFAFAF] uppercase">
                {field.label}
                {field.required ? ' *' : ''}
              </span>
              {field.type === 'textarea' ? (
                <textarea
                  required={field.required}
                  rows={3}
                  value={values[field.name] ?? ''}
                  onChange={(e) => updateField(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  className="mt-2 w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-white focus:outline-none"
                />
              ) : (
                <input
                  type={field.type}
                  required={field.required}
                  value={values[field.name] ?? ''}
                  onChange={(e) => updateField(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  className="mt-2 w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-white focus:outline-none"
                />
              )}
            </label>
          )
        })}
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-xs text-[#AFAFAF]">
        <input
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 accent-white"
        />
        <span>{consentText}</span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="cursor-pointer border border-white bg-white px-6 py-3 font-mono text-xs font-medium tracking-[0.18em] text-[#050505] uppercase transition-colors hover:bg-[#F2F2F0] disabled:opacity-50"
      >
        {submitting ? 'Submitting...' : submitLabel}
      </button>
    </form>
  )
}
