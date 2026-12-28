import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import type { AppRoute, IndustrySpec } from '@/data/aintrixData'

interface IndustryDetailProps {
  industry: IndustrySpec | null
  onClose: () => void
  onOpenPage: (route: AppRoute) => void
}

/**
 * Full-screen architectural feature reveal when clicking an industry card.
 */
export function IndustryDetail({
  industry,
  onClose,
  onOpenPage,
}: IndustryDetailProps) {
  useEffect(() => {
    if (!industry) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [industry, onClose])

  return (
    <AnimatePresence>
      {industry && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={industry.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#050505]/92 p-4 backdrop-blur-md sm:p-8"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 16, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="aintrix-glass relative grid w-full max-w-4xl grid-cols-1 overflow-hidden border border-white/20 bg-[#0A0A0A] md:grid-cols-12"
          >
            <div className="relative min-h-64 bg-[#050505] md:col-span-5">
              <img
                src={industry.image}
                alt={industry.imageAlt}
                className="h-full w-full object-cover grayscale"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/80 via-transparent to-transparent" />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-9 md:col-span-7">
              <div>
                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <span className="font-mono text-xs tracking-[0.22em] text-[#AFAFAF]">
                    FRONTIER AREA {industry.number}
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    className="cursor-pointer border border-white/20 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-white uppercase transition-colors hover:bg-white hover:text-[#050505]"
                  >
                    Close
                  </button>
                </div>

                <span className="mt-5 inline-block border border-white/25 px-2.5 py-1 font-mono text-[10px] tracking-[0.2em] text-[#D7D7D7] uppercase">
                  {industry.status}
                </span>

                <h3 className="mt-4 font-display text-2xl font-medium tracking-tight text-white sm:text-3xl">
                  {industry.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#D7D7D7] sm:text-base">
                  {industry.introduction}
                </p>

                <ul className="mt-6 space-y-2 border-t border-white/10 pt-4">
                  {industry.focusAreas.map((area) => (
                    <li
                      key={area}
                      className="flex items-start gap-2.5 text-xs text-[#AFAFAF] sm:text-sm"
                    >
                      <span className="mt-1.5 block h-1 w-1 shrink-0 bg-white" />
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>

                <p className="mt-5 border border-white/12 bg-[#111111] p-3.5 text-xs leading-relaxed text-[#AFAFAF]">
                  {industry.disclaimer}
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    onOpenPage(`/industries/${industry.slug}`)
                  }}
                  className="cursor-pointer border border-white bg-white px-5 py-2.5 font-mono text-xs font-medium tracking-[0.18em] text-[#050505] uppercase transition-colors hover:bg-[#F2F2F0]"
                >
                  View Industry Brief →
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
