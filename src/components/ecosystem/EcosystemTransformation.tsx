import { SplitText } from '@/components/common/SplitText'
import { BRAND_CONTENT, VENTURES, type AppRoute } from '@/data/aintrixData'

interface EcosystemTransformationProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

/**
 * Section 03 — Ecosystem Narrative & Connected Three-Entity Venture Cards:
 * Presents the AINTRIX Ecosystem headline and clickable venture profiles.
 */
export function EcosystemTransformation({ onNavigate }: EcosystemTransformationProps) {
  return (
    <section
      id="ecosystem"
      aria-label="AINTRIX Ecosystem"
      className="relative w-full border-t border-white/10 bg-[#050505] py-20 sm:py-24"
    >
      <div className="aintrix-container">
        <div className="mb-14 grid grid-cols-1 gap-8 border-b border-white/10 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] tracking-[0.26em] text-[#AFAFAF] uppercase">
              {BRAND_CONTENT.ecosystem.label}
            </p>
            <SplitText
              as="h2"
              text={BRAND_CONTENT.ecosystem.headline}
              className="mt-3 font-display text-[clamp(2rem,3.8vw,3.4rem)] leading-[1.06] font-medium tracking-[-0.025em] text-white"
            />
          </div>
          <div className="lg:col-span-5">
            <p className="border-l border-white/15 pl-5 text-sm leading-relaxed text-[#D7D7D7] sm:text-base">
              {BRAND_CONTENT.ecosystem.supporting}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {VENTURES.map((venture, idx) => (
            <button
              key={venture.id}
              type="button"
              onClick={() => onNavigate(venture.route)}
              className="group flex cursor-pointer flex-col justify-between border border-white/12 bg-[#111111]/80 p-7 text-left transition-all duration-300 hover:border-white/50 hover:bg-[#161618]"
            >
              <div>
                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <span className="font-mono text-[11px] tracking-[0.22em] text-[#AFAFAF]">
                    0{idx + 1}
                  </span>
                  {venture.established && (
                    <span className="font-mono text-[10px] tracking-[0.2em] text-[#AFAFAF] uppercase">
                      {venture.established}
                    </span>
                  )}
                </div>

                <h3 className="mt-6 font-display text-2xl font-medium tracking-tight text-white">
                  {venture.name}
                </h3>
                <p className="mt-1.5 font-mono text-[11px] tracking-[0.18em] text-[#D7D7D7] uppercase">
                  {venture.category}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#AFAFAF]">
                  {venture.summary}
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[11px] tracking-[0.2em] text-white uppercase">
                <span>Open Venture Profile</span>
                <span className="transition-transform duration-300 group-hover:translate-x-1.5">
                  →
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
