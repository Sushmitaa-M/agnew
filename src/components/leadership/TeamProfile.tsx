import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import type { LeadershipRoleSpec } from '@/data/aintrixData'

interface TeamProfileProps {
  profile: LeadershipRoleSpec | null
  onClose: () => void
}

/**
 * Dedicated leadership profile modal displaying verified responsibilities
 * and stewardship scope without fabricating unverified personal biographies.
 */
export function TeamProfile({ profile, onClose }: TeamProfileProps) {
  useEffect(() => {
    if (!profile) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [profile, onClose])

  return (
    <AnimatePresence>
      {profile && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={profile.role}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/92 p-4 backdrop-blur-md sm:p-8"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 20, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 12, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl border border-white/20 bg-[#0A0A0A] p-7 sm:p-10"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="font-mono text-[11px] tracking-[0.22em] text-[#AFAFAF] uppercase">
                {profile.entity}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer border border-white/20 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-white uppercase transition-colors hover:bg-white hover:text-[#050505]"
              >
                Close
              </button>
            </div>

            <h3 className="mt-6 font-display text-2xl font-medium tracking-tight text-white sm:text-3xl">
              {profile.role}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#D7D7D7] sm:text-base">
              {profile.focus}
            </p>

            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#AFAFAF] uppercase">
                Key Responsibilities
              </p>
              <ul className="mt-3 space-y-2.5">
                {profile.responsibilities.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#D7D7D7]"
                  >
                    <span className="mt-2 block h-1 w-1 shrink-0 bg-white" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-6 border border-white/12 bg-[#111111] p-3.5 text-xs text-[#AFAFAF]">
              {profile.statusNote}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
