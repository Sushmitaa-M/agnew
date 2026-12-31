import { CareersSubpage } from '@/components/careers/CareersSubpage'
import { CompanySubpage } from '@/components/company/CompanySubpage'
import { ContactExperience } from '@/components/contact/ContactExperience'
import { IndustriesSubpage } from '@/components/industries/IndustriesSubpage'
import { InsightsSubpage } from '@/components/insights/InsightsSubpage'
import { InstitutionsPage } from '@/components/institutions/InstitutionsPage'
import { InvestorsSubpage } from '@/components/investors/InvestorsSubpage'
import { PeopleSubpage } from '@/components/people/PeopleSubpage'
import { RyzeworksSubpage } from '@/components/ventures/RyzeworksSubpage'
import { ShadowsSphereSubpage } from '@/components/ventures/ShadowsSphereSubpage'
import { VenturesSubpage } from '@/components/ventures/VenturesSubpage'
import { VentureStudioSubpage } from '@/components/venture-studio/VentureStudioSubpage'
import { BRAND_CONTENT, INDUSTRIES, type AppRoute } from '@/data/aintrixData'
import { FRONTIER_SUBPAGE_CONTENT } from '@/data/subpageContent'

interface SubPageViewProps {
  route: AppRoute
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

/**
 * Dedicated architectural sub-pages for Company, Ventures, Venture Studio,
 * Institutions, Careers, Contact, Frontier Industries, People, Investors,
 * Insights, and Legal routes. Does not alter the landing page or route paths.
 */
export function SubPageView({ route, onNavigate }: SubPageViewProps) {
  const renderBackBar = (eyebrow: string) => (
    <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
      <span className="font-mono text-[11px] tracking-[0.24em] text-[#AFAFAF] uppercase">
        {eyebrow}
      </span>
      <button
        type="button"
        onClick={() => onNavigate('/', 'hero')}
        className="cursor-pointer border border-white/20 px-4 py-1.5 font-mono text-[11px] tracking-[0.18em] text-white uppercase transition-colors hover:border-white"
      >
        ← Return to Monument Story
      </button>
    </div>
  )

  // ── 01. Company ────────────────────────────────────────────────────────────
  if (route === '/company') {
    return <CompanySubpage onNavigate={onNavigate} />
  }

  // ── 02. Ventures ───────────────────────────────────────────────────────────
  if (route === '/ventures') {
    return <VenturesSubpage onNavigate={onNavigate} />
  }

  if (route === '/ventures/ryzeworks') {
    return <RyzeworksSubpage onNavigate={onNavigate} />
  }

  if (route === '/ventures/shadows-sphere') {
    return <ShadowsSphereSubpage onNavigate={onNavigate} />
  }

  // ── 03. Venture Studio ─────────────────────────────────────────────────────
  if (route === '/venture-studio' || route.startsWith('/venture-studio/')) {
    return <VentureStudioSubpage route={route} onNavigate={onNavigate} />
  }

  // ── 04. Institutions ───────────────────────────────────────────────────────
  if (route === '/partners') {
    return <InstitutionsPage onNavigate={onNavigate} />
  }

  // ── 05. Careers ────────────────────────────────────────────────────────────
  if (route === '/careers') {
    return <CareersSubpage onNavigate={onNavigate} />
  }

  // ── 06. Contact ────────────────────────────────────────────────────────────
  if (route === '/contact') {
    return <ContactExperience onNavigate={onNavigate} />
  }

  // ── 07. Frontier Industries ────────────────────────────────────────────────
  if (route === '/industries') {
    return <IndustriesSubpage onNavigate={onNavigate} />
  }

  if (route.startsWith('/industries/')) {
    const slug = route.replace('/industries/', '')
    const item = FRONTIER_SUBPAGE_CONTENT.industries.find((i) => i.slug === slug)
    const media = INDUSTRIES.find((i) => i.slug === slug)
    if (item && media) {
      return (
        <div className="aintrix-container pt-28 pb-24">
          {renderBackBar(`07 / FRONTIER INDUSTRIES // ${media.number}`)}
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-block border border-white/25 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[#D7D7D7] uppercase">
                {FRONTIER_SUBPAGE_CONTENT.status}
              </span>
              <h1 className="mt-4 font-display text-4xl font-medium tracking-tight text-white sm:text-5xl">
                {item.title}
              </h1>
              <p className="mt-2 font-mono text-xs tracking-[0.2em] text-[#AFAFAF] uppercase">
                {item.subtitle}
              </p>
              <p className="mt-5 text-base leading-relaxed text-[#D7D7D7]">{item.description}</p>
              <p className="mt-8 border border-white/15 bg-[#111111] p-4 text-xs leading-relaxed text-[#AFAFAF]">
                <strong className="text-white">{FRONTIER_SUBPAGE_CONTENT.status}.</strong>{' '}
                {FRONTIER_SUBPAGE_CONTENT.disclaimer}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="mt-7 cursor-pointer border border-white bg-white px-6 py-3 font-mono text-xs font-medium tracking-[0.18em] text-[#050505] uppercase transition-colors hover:bg-[#F2F2F0]"
              >
                {FRONTIER_SUBPAGE_CONTENT.cta} →
              </button>
            </div>
            <div className="lg:col-span-6">
              <div className="aspect-[16/10] overflow-hidden border border-white/15 bg-[#050505]">
                <img
                  src={media.image}
                  alt={media.imageAlt}
                  className="h-full w-full object-cover grayscale"
                />
              </div>
            </div>
          </div>
        </div>
      )
    }
  }

  // ── 08. People ─────────────────────────────────────────────────────────────
  if (route === '/people') {
    return <PeopleSubpage onNavigate={onNavigate} />
  }

  // ── 09. Investors & Strategic Partners ─────────────────────────────────────
  if (route === '/investors') {
    return <InvestorsSubpage />
  }

  // ── 10. Insights ───────────────────────────────────────────────────────────
  if (route === '/insights' || route.startsWith('/insights/')) {
    return <InsightsSubpage route={route} onNavigate={onNavigate} />
  }

  // ── Legal ──────────────────────────────────────────────────────────────────
  if (route === '/privacy' || route === '/terms' || route === '/accessibility') {
    const title =
      route === '/privacy'
        ? 'PRIVACY POLICY'
        : route === '/terms'
          ? 'TERMS OF USE'
          : 'ACCESSIBILITY STATEMENT'
    return (
      <div className="aintrix-container pt-28 pb-24">
        {renderBackBar(`GOVERNANCE // ${title}`)}
        <h1 className="font-display text-4xl font-medium tracking-tight text-white">{title}</h1>
        <div className="mt-6 max-w-3xl space-y-4 text-sm leading-relaxed text-[#D7D7D7]">
          <p>
            {BRAND_CONTENT.legalName} maintains strict institutional governance over corporate communications, visitor privacy, and digital accessibility.
          </p>
          <p>
            This website supports keyboard navigation, semantic landmarks, reduced-motion preferences, and non-WebGL accessible fallbacks across all core content sections.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="aintrix-container pt-28 pb-24">
      {renderBackBar('PAGE NOT FOUND')}
      <h1 className="font-display text-4xl font-medium text-white">404 — STRUCTURE NOT FOUND</h1>
      <p className="mt-4 text-sm text-[#AFAFAF]">
        The requested route does not exist in the AINTRIX architecture.
      </p>
    </div>
  )
}
