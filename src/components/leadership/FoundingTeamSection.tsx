import { useEffect, useRef, useState } from 'react'
import { createLeadershipTimeline } from '@/animations/leadershipTimeline'
import { SplitText } from '@/components/common/SplitText'
import { TeamCard } from '@/components/leadership/TeamCard'
import { TeamProfile } from '@/components/leadership/TeamProfile'
import { BRAND_CONTENT, LEADERSHIP_ROLES, type LeadershipRoleSpec } from '@/data/aintrixData'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/**
 * Section 07 — Founding Team:
 * Asymmetric monochrome editorial leadership cards with depth reveals
 * and verified stewardship modal.
 */
export function FoundingTeamSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const prefersReducedMotion = useReducedMotion()
  const [selectedProfile, setSelectedProfile] = useState<LeadershipRoleSpec | null>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    return createLeadershipTimeline(el, prefersReducedMotion)
  }, [prefersReducedMotion])

  return (
    <section
      id="founding-team"
      ref={sectionRef}
      aria-label="Founding Team"
      className="relative border-t border-white/10 bg-[#050505] py-24 sm:py-32"
    >
      <div className="aintrix-container">
        <div className="mb-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] tracking-[0.26em] text-[#AFAFAF] uppercase">
              {BRAND_CONTENT.team.label}
            </p>
            <SplitText
              as="h2"
              text={BRAND_CONTENT.team.headline}
              className="mt-3 font-display text-[clamp(2rem,4vw,3.8rem)] leading-[1.04] font-medium tracking-[-0.025em] text-white"
            />
          </div>
          <div className="lg:col-span-5">
            <p className="border-l border-white/15 pl-5 text-sm leading-relaxed text-[#D7D7D7] sm:text-base">
              {BRAND_CONTENT.team.supporting}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:items-start">
          {LEADERSHIP_ROLES.map((profile, idx) => (
            <TeamCard
              key={profile.id}
              profile={profile}
              index={idx}
              onSelect={setSelectedProfile}
            />
          ))}
        </div>
      </div>

      <TeamProfile
        profile={selectedProfile}
        onClose={() => setSelectedProfile(null)}
      />
    </section>
  )
}
