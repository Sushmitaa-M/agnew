import type { AppRoute, VenturePathwaySpec } from '@/data/aintrixData'

interface PathwayCardProps {
  pathway: VenturePathwaySpec
  isSelected: boolean
  onSelect: () => void
  onNavigate: (route: AppRoute) => void
}

/**
 * Vertical architectural panel for a Venture Studio pathway.
 * Selection works cleanly on click/keyboard without relying on hover.
 */
export function PathwayCard({
  pathway,
  isSelected,
  onSelect,
  onNavigate,
}: PathwayCardProps) {
  return (
    <div
      data-venture-panel=""
      className={`group relative flex flex-col justify-between border transition-colors duration-300 ${
        isSelected
          ? 'border-white/55 bg-[#141416]'
          : 'border-white/12 bg-[#0B0B0D] hover:border-white/35'
      }`}
    >
      <button
        type="button"
        aria-expanded={isSelected}
        onClick={onSelect}
        className="flex flex-1 cursor-pointer flex-col justify-between p-6 text-left sm:p-7"
      >
        <div>
          <div className="flex items-center justify-between border-b border-white/10 pb-5">
            <span className="font-display text-4xl font-light tracking-tight text-white/85 sm:text-5xl">
              {pathway.number}
            </span>
            <span className="font-mono text-[10px] tracking-[0.22em] text-[#AFAFAF] uppercase">
              {isSelected ? 'ACTIVE' : 'SELECT'}
            </span>
          </div>

          <h3 className="mt-8 font-display text-xl font-medium tracking-tight text-white sm:text-2xl">
            {pathway.shortLabel}
          </h3>
          <p className="mt-2 font-mono text-[11px] tracking-[0.14em] text-[#AFAFAF] uppercase">
            {pathway.architectureNote}
          </p>
        </div>

        {/* Architectural Blueprint Structural Accent */}
        <div
          aria-hidden="true"
          className="mt-8 flex h-16 items-end justify-between border-t border-white/10 pt-4"
        >
          <div className="flex items-end gap-1.5">
            <span className="block h-5 w-1 bg-white/25" />
            <span className="block h-8 w-1 bg-white/40" />
            <span
              className={`block w-1 transition-all duration-300 ${
                isSelected ? 'h-12 bg-white' : 'h-6 bg-white/20'
              }`}
            />
          </div>
          <span className="font-mono text-xs text-[#D7D7D7]">
            {isSelected ? '−' : '+'}
          </span>
        </div>
      </button>

      {isSelected && (
        <div className="border-t border-white/15 bg-[#111111] px-6 py-5 sm:px-7">
          <p className="text-sm leading-relaxed text-[#D7D7D7]">{pathway.description}</p>
          <button
            type="button"
            onClick={() => onNavigate(pathway.route)}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 border border-white bg-white px-4 py-2 font-mono text-[11px] font-medium tracking-[0.18em] text-[#050505] uppercase transition-colors hover:bg-[#F2F2F0]"
          >
            <span>{pathway.ctaLabel}</span>
            <span>→</span>
          </button>
        </div>
      )}
    </div>
  )
}
