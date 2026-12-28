import type { LeadershipRoleSpec } from '@/data/aintrixData'

interface TeamCardProps {
  profile: LeadershipRoleSpec
  index: number
  onSelect: (profile: LeadershipRoleSpec) => void
}

/**
 * Asymmetric monochrome leadership card with architectural portrait frame,
 * hover scale & border underline animation, and click-to-inspect profile modal.
 */
export function TeamCard({ profile, index, onSelect }: TeamCardProps) {
  const offsetClass =
    index === 1 ? 'lg:mt-12' : index === 2 ? 'lg:mt-24' : ''

  return (
    <button
      type="button"
      data-team-card=""
      onClick={() => onSelect(profile)}
      className={`group flex cursor-pointer flex-col justify-between border border-white/12 bg-[#0D0D0F] p-5 text-left transition-colors duration-300 hover:border-white/50 ${offsetClass}`}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden border border-white/10 bg-[#050505]">
        <div
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center transition-transform duration-700 group-hover:scale-106"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, rgba(255,255,255,0.12) 0%, rgba(17,17,17,0.85) 55%, #050505 100%)',
          }}
        >
          <svg
            viewBox="0 0 200 250"
            className="h-4/5 w-4/5 text-white/25 transition-colors duration-500 group-hover:text-white/45"
            aria-hidden="true"
          >
            <rect
              x="24"
              y="20"
              width="152"
              height="210"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.75"
            />
            <circle
              cx="100"
              cy="90"
              r="30"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
            <path
              d="M44 215 C44 155 156 155 156 215"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
            <line
              x1="100"
              y1="20"
              x2="100"
              y2="230"
              stroke="currentColor"
              strokeWidth="0.4"
              strokeDasharray="4 4"
            />
          </svg>
        </div>

        <span className="absolute top-3 left-3 border border-white/20 bg-[#050505]/85 px-2.5 py-1 font-mono text-[9px] tracking-[0.2em] text-[#AFAFAF] uppercase">
          0{index + 1} / VERIFIED ROLE
        </span>
      </div>

      <div className="mt-5">
        <p className="font-mono text-[10px] tracking-[0.2em] text-[#AFAFAF] uppercase">
          {profile.entity}
        </p>
        <h3 className="mt-2 font-display text-xl font-medium tracking-tight text-white">
          {profile.role}
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-[#AFAFAF]">
          {profile.focus}
        </p>

        <div className="mt-5 border-t border-white/10 pt-3">
          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.18em] text-[#D7D7D7] uppercase transition-colors group-hover:text-white">
            <span>Inspect Leadership Mandate</span>
            <span className="transition-transform duration-300 group-hover:translate-x-1.5">
              →
            </span>
          </div>
          <span className="mt-2 block h-px w-0 bg-white transition-all duration-500 group-hover:w-full" />
        </div>
      </div>
    </button>
  )
}
