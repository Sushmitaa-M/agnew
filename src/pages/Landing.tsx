import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { FrontierIndustriesSection } from '@/components/industries/FrontierIndustriesSection'
import { FluidPartnershipsSection } from '@/components/institutions/FluidPartnershipsSection'
import { VentureStudioAccordion } from '@/components/venture-studio/VentureStudioAccordion'
import { TeamProfile } from '@/components/leadership/TeamProfile'
import { INDUSTRIES, LEADERSHIP_ROLES, VENTURES, type AppRoute, type LeadershipRoleSpec } from '@/data/aintrixData'
import { connectLanding } from '@/animations/landingMotion'
import './landing.css'

type Navigate = (route: AppRoute) => void

function Label({ children }: { children: ReactNode }) {
  return <p className="ax-label">{children}</p>
}

function Arrow() {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
    <path d="M4 20 20 4M5 4h15v15" />
  </svg>
}

export function Landing({ go }: { go: Navigate }) {
  const [profile, setProfile] = useState<LeadershipRoleSpec | null>(null)
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => connectLanding(root.current!), [])
  return <div className="ax" ref={root}>
    <FrontierIndustriesSection onNavigate={go} />
    <div className="ind-ticker" aria-label="Frontier industries ticker">
      <div className="ind-ticker-track">
        {[...INDUSTRIES, ...INDUSTRIES].map((item, i) => (
          <span key={`${item.slug}-${i}`} className="ind-ticker-item">
            <span className="ind-ticker-text">{item.title}</span>
            <span className="ind-ticker-dot" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
    <VentureStudioAccordion onNavigate={go} />
    <FluidPartnershipsSection onNavigate={go} />
    <section id="founding-team" className="aintrix-container ax-space">
      <div>
        <div className="ax-head">
          <div><Label>06 / Founding team</Label><h2>Leadership</h2></div>
          <button className="ax-link" onClick={() => go('/people')}>Our people <Arrow /></button>
        </div>
        <div className="ax-roles">
          {LEADERSHIP_ROLES.map((role, i) => <button key={role.id} aria-haspopup="dialog" onClick={() => setProfile(role)}>
            <span>{VENTURES[i].name}<Arrow /></span><p>{role.focus}</p>
          </button>)}
        </div>
      </div>
      <TeamProfile profile={profile} onClose={() => setProfile(null)} />
    </section>
  </div>
}
