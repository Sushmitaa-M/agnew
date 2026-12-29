import { useState } from 'react'
import type { AppRoute } from '@/data/aintrixData'
import { NavigationMenu } from '@/components/layout/NavigationMenu'

interface HeaderProps {
  visible: boolean
  activeRoute: AppRoute
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

const COMPACT_LINKS: { label: string; route: AppRoute; sectionId?: string }[] = [
  { label: 'Company', route: '/company', sectionId: 'philosophy' },
  { label: 'Ventures', route: '/ventures', sectionId: 'ecosystem' },
  { label: 'Industries', route: '/industries', sectionId: 'industries' },
  { label: 'Venture Studio', route: '/venture-studio', sectionId: 'venture-studio' },
  { label: 'People', route: '/people', sectionId: 'founding-team' },
  { label: 'Partners', route: '/partners', sectionId: 'institutions' },
  { label: 'Contact', route: '/contact' },
]

/**
 * Minimal architectural fixed header revealed after the Section 01 intro completes.
 */
export function Header({ visible, activeRoute, onNavigate }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  if (!visible) return null

  return (
    <>
      <header
        data-site-header
        className={`fixed top-0 right-0 left-0 z-40 border-b border-white/8 bg-[#050505]/70 backdrop-blur-md transition-[opacity,transform,background-color,border-color,color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          visible ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0 pointer-events-none'
        }`}
      >
        <div className="aintrix-container flex h-16 items-center justify-between gap-6">
          {/* AINTRIX Geometric Brand Mark */}
          <button
            type="button"
            onClick={() => onNavigate('/', 'hero')}
            aria-label="AINTRIX Home"
            data-header-brand
            className="flex cursor-pointer items-center gap-3 text-white transition-colors duration-500 hover:opacity-80"
          >
            <svg
              viewBox="0 0 704 100"
              className="h-4 w-auto"
              aria-hidden="true"
            >
              <path
                fill="currentColor"
                d="M58 2 L114 98 H94 L58 34 L22 98 H2 Z M144 2 H164 V98 H144 Z M194 2 H212 L268 72 V2 H286 V98 H268 L212 28 V98 H194 Z M316 2 H416 V19 H375 V98 H357 V19 H316 Z M446 2 H504 C524 2 536 14 536 31 C536 46 526 56 509 59 L537 98 H516 L490 61 H465 V98 H447 V44 H503 C513 44 518 39 518 31 C518 23 513 18 503 18 H446 Z M566 2 H586 V98 H566 Z M616 2 H638 L666 39 L694 2 H716 L677 50 L717 98 H695 L666 60 L637 98 H615 L655 50 Z"
              />
            </svg>
          </button>

          {/* Desktop Editorial Links */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
            {COMPACT_LINKS.map((item) => {
              const isActive = activeRoute === item.route
              return (
                <button
                  key={item.route}
                  type="button"
                  data-header-link
                  data-active={isActive || undefined}
                  onClick={() => onNavigate(item.route, item.sectionId)}
                  className={`cursor-pointer font-mono text-[11px] tracking-[0.18em] uppercase transition-colors duration-500 ${
                    isActive ? 'text-white' : 'text-[#AFAFAF] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </nav>

          {/* Menu Trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            data-header-menu
            className="flex cursor-pointer items-center gap-2.5 border border-white/15 bg-[#111111]/70 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.2em] text-white uppercase transition-colors duration-500 hover:border-white/45"
          >
            <span>Menu</span>
            <span className="flex flex-col gap-1" aria-hidden="true">
              <span data-header-bar className="block h-px w-3.5 bg-white transition-colors duration-500" />
              <span data-header-bar className="block h-px w-2.5 bg-[#AFAFAF] transition-colors duration-500" />
            </span>
          </button>
        </div>
      </header>

      <NavigationMenu
        open={menuOpen}
        activeRoute={activeRoute}
        onClose={() => setMenuOpen(false)}
        onNavigate={onNavigate}
      />
    </>
  )
}
