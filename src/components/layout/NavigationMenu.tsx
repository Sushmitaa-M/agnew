import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import { BRAND_CONTENT, NAV_ITEMS, type AppRoute } from '@/data/aintrixData'

interface NavigationMenuProps {
  open: boolean
  activeRoute: AppRoute
  onClose: () => void
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

/**
 * Full-screen monochrome architectural navigation overlay.
 */
export function NavigationMenu({
  open,
  activeRoute,
  onClose,
  onNavigate,
}: NavigationMenuProps) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="AINTRIX Site Navigation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#050505]/97 px-6 py-8 backdrop-blur-md sm:px-12 sm:py-10"
        >
          {/* Top Bar */}
          <div className="aintrix-container flex items-center justify-between border-b border-white/10 pb-5">
            <span className="font-mono text-xs tracking-[0.28em] text-[#AFAFAF] uppercase">
              {BRAND_CONTENT.legalName}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer border border-white/20 px-4 py-1.5 font-mono text-xs tracking-[0.22em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-[#050505]"
            >
              Close
            </button>
          </div>

          {/* Primary Navigation Grid */}
          <nav className="aintrix-container my-auto grid grid-cols-1 gap-x-12 gap-y-4 py-10 md:grid-cols-2 lg:grid-cols-3">
            {NAV_ITEMS.map((item, idx) => {
              const isActive = activeRoute === item.route
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => {
                    onNavigate(item.route, item.sectionId)
                    onClose()
                  }}
                  className="group flex cursor-pointer items-baseline gap-4 border-b border-white/10 py-3 text-left transition-colors hover:border-white/50"
                >
                  <span className="font-mono text-xs text-[#AFAFAF]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`font-display text-2xl tracking-tight transition-transform duration-300 group-hover:translate-x-2 sm:text-3xl ${
                      isActive ? 'text-white' : 'text-[#D7D7D7] group-hover:text-white'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => {
                onNavigate('/investors')
                onClose()
              }}
              className="group flex cursor-pointer items-baseline gap-4 border-b border-white/10 py-3 text-left transition-colors hover:border-white/50"
            >
              <span className="font-mono text-xs text-[#AFAFAF]">11</span>
              <span className="font-display text-2xl tracking-tight text-[#D7D7D7] transition-transform duration-300 group-hover:translate-x-2 group-hover:text-white sm:text-3xl">
                Investors
              </span>
            </button>
          </nav>

          {/* Bottom Venture Links */}
          <div className="aintrix-container flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-center gap-6 font-mono text-xs tracking-[0.18em] text-[#AFAFAF] uppercase">
              <button
                type="button"
                onClick={() => {
                  onNavigate('/ventures/ryzeworks')
                  onClose()
                }}
                className="cursor-pointer transition-colors hover:text-white"
              >
                RYZEWORKS — Creative Infrastructure
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('/ventures/shadows-sphere')
                  onClose()
                }}
                className="cursor-pointer transition-colors hover:text-white"
              >
                SHADOWS SPHERE — Enterprise Systems
              </button>
            </div>
            <span className="font-mono text-[11px] tracking-[0.2em] text-[#AFAFAF]/70 uppercase">
              Monochrome Venture Architecture
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
