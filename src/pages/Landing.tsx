import { FrontierIndustriesSection } from '@/components/industries/FrontierIndustriesSection'
import { FluidPartnershipsSection } from '@/components/institutions/FluidPartnershipsSection'
import { VentureStudioAccordion } from '@/components/venture-studio/VentureStudioAccordion'
import { LeadershipGlassSection } from '@/components/leadership/LeadershipGlassSection'
import { INDUSTRIES, type AppRoute } from '@/data/aintrixData'
import './landing.css'

type Navigate = (route: AppRoute) => void

export function Landing({ go }: { go: Navigate }) {
  return <div className="ax">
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
    <LeadershipGlassSection onNavigate={go} />
  </div>
}
