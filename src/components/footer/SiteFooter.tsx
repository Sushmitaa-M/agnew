import { BRAND_CONTENT, NAV_ITEMS, type AppRoute } from '@/data/aintrixData'

interface SiteFooterProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

/**
 * Section 09 — Site Footer:
 * Monochrome architectural closing chapter for AINTRIX GLOBAL PRIVATE LIMITED.
 */
export function SiteFooter({ onNavigate }: SiteFooterProps) {
  return (
    <footer className="relative z-20 border-t border-white/15 bg-[#050505] pt-16 pb-10 text-white">
      <div className="aintrix-container">
        <div className="grid grid-cols-1 gap-12 border-b border-white/10 pb-14 md:grid-cols-12">
          {/* Corporate Identity */}
          <div className="md:col-span-5">
            <p className="font-mono text-xs tracking-[0.24em] text-white uppercase">
              {BRAND_CONTENT.legalName}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#AFAFAF]">
              An institutional venture company building the structures behind what comes next across creative infrastructure, enterprise systems, and frontier exploration.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/investors')}
                className="cursor-pointer border border-white/20 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.2em] text-[#D7D7D7] uppercase transition-colors hover:border-white hover:text-white"
              >
                Investors & Governance
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="cursor-pointer border border-white/20 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.2em] text-[#D7D7D7] uppercase transition-colors hover:border-white hover:text-white"
              >
                Official Enquiries
              </button>
            </div>
          </div>

          {/* Primary Navigation */}
          <div className="md:col-span-4">
            <p className="font-mono text-[10px] tracking-[0.24em] text-[#AFAFAF] uppercase">
              Navigation
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {NAV_ITEMS.map((item) => (
                <li key={item.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.route, item.sectionId)}
                    className="cursor-pointer text-xs text-[#D7D7D7] transition-colors hover:text-white"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact, Legal & Channels */}
          <div className="space-y-6 md:col-span-3">
            <div>
              <p className="font-mono text-[10px] tracking-[0.24em] text-[#AFAFAF] uppercase">
                Contact & Office
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-[#AFAFAF]">
                Verified direct email, phone, and registered office details are accessible through our official enquiry desk upon verification.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="mt-2 cursor-pointer font-mono text-[11px] tracking-[0.16em] text-white underline underline-offset-4"
              >
                Submit Official Enquiry →
              </button>
            </div>

            <div>
              <p className="font-mono text-[10px] tracking-[0.24em] text-[#AFAFAF] uppercase">
                Legal
              </p>
              <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#AFAFAF]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/privacy')}
                    className="cursor-pointer transition-colors hover:text-white"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/terms')}
                    className="cursor-pointer transition-colors hover:text-white"
                  >
                    Terms of Use
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/accessibility')}
                    className="cursor-pointer transition-colors hover:text-white"
                  >
                    Accessibility Statement
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Large Architectural Brand Signature */}
        <div className="py-10">
          <svg
            viewBox="0 0 720 100"
            className="w-full text-white/12"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M58 2 L114 98 H94 L58 34 L22 98 H2 Z M144 2 H164 V98 H144 Z M194 2 H212 L268 72 V2 H286 V98 H268 L212 28 V98 H194 Z M316 2 H416 V19 H375 V98 H357 V19 H316 Z M446 2 H504 C524 2 536 14 536 31 C536 46 526 56 509 59 L537 98 H516 L490 61 H465 V98 H447 V44 H503 C513 44 518 39 518 31 C518 23 513 18 503 18 H446 Z M566 2 H586 V98 H566 Z M616 2 H638 L666 39 L694 2 H716 L677 50 L717 98 H695 L666 60 L637 98 H615 L655 50 Z"
            />
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono text-[10px] tracking-[0.2em] text-[#AFAFAF] uppercase">
          <span>© {new Date().getFullYear()} {BRAND_CONTENT.legalName}. All rights reserved.</span>
          <span>Official LinkedIn & Social Links Published Upon Verification</span>
        </div>
      </div>
    </footer>
  )
}
