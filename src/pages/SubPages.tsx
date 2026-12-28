import { EnquiryForm } from '@/components/forms/EnquiryForm'
import {
  BRAND_CONTENT,
  INDUSTRIES,
  LEADERSHIP_ROLES,
  VENTURES,
  VENTURE_PATHWAYS,
  type AppRoute,
} from '@/data/aintrixData'

interface SubPageViewProps {
  route: AppRoute
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

/**
 * Dedicated architectural sub-pages for Ventures, Industries, Venture Studio pathways,
 * Company, People, Partners, Investors, Insights, Careers, Contact, and Legal routes.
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

  // Venture index & detail pages
  if (route === '/ventures') {
    return (
      <div className="aintrix-container pt-28 pb-24">
        {renderBackBar('ECOSYSTEM VENTURES')}
        <h1 className="max-w-4xl font-display text-4xl font-medium tracking-tight text-white sm:text-6xl">
          {BRAND_CONTENT.ecosystem.headline}
        </h1>
        <p className="mt-4 max-w-2xl text-base text-[#D7D7D7]">
          {BRAND_CONTENT.ecosystem.supporting}
        </p>
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {VENTURES.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onNavigate(v.route)}
              className="group cursor-pointer border border-white/15 bg-[#111111] p-6 text-left transition-colors hover:border-white/50"
            >
              <h2 className="font-display text-2xl text-white">{v.name}</h2>
              <p className="mt-1 font-mono text-[10px] tracking-[0.2em] text-[#AFAFAF] uppercase">
                {v.category}
              </p>
              <p className="mt-4 text-sm text-[#D7D7D7]">{v.summary}</p>
              <span className="mt-6 inline-block font-mono text-[11px] tracking-[0.18em] text-white uppercase">
                Explore →
              </span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (route === '/ventures/ryzeworks' || route === '/ventures/shadows-sphere') {
    const venture = VENTURES.find((v) => v.route === route)!
    return (
      <div className="aintrix-container pt-28 pb-24">
        {renderBackBar(`ECOSYSTEM VENTURE // ${venture.name}`)}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="font-display text-4xl font-medium tracking-tight text-white sm:text-6xl">
              {venture.name}
            </h1>
            <p className="mt-3 font-mono text-xs tracking-[0.22em] text-[#D7D7D7] uppercase">
              {venture.category} {venture.established ? `• ${venture.established}` : ''}
            </p>
            <p className="mt-6 text-base leading-relaxed text-[#D7D7D7] sm:text-lg">
              {venture.summary}
            </p>
            <div className="mt-8 border border-white/12 bg-[#111111] p-6">
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#AFAFAF] uppercase">
                Architectural Identity
              </p>
              <p className="mt-2 text-sm text-white">{venture.architecturalIdentity}</p>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="border border-white/15 bg-[#0D0D0F] p-7">
              <p className="font-mono text-[11px] tracking-[0.22em] text-[#AFAFAF] uppercase">
                Core Mandate
              </p>
              <ul className="mt-5 space-y-4">
                {venture.pillars.map((pillar) => (
                  <li key={pillar} className="border-b border-white/10 pb-3 text-sm text-[#D7D7D7]">
                    {pillar}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="mt-6 w-full cursor-pointer border border-white bg-white px-5 py-3 font-mono text-xs font-medium tracking-[0.18em] text-[#050505] uppercase transition-colors hover:bg-[#F2F2F0]"
              >
                Connect With {venture.name}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Frontier Industries index & detail pages
  if (route === '/industries') {
    return (
      <div className="aintrix-container pt-28 pb-24">
        {renderBackBar('OUR FRONTIER INDUSTRIES')}
        <h1 className="max-w-4xl font-display text-4xl font-medium tracking-tight text-white sm:text-6xl">
          {BRAND_CONTENT.industries.headline}
        </h1>
        <p className="mt-4 max-w-2xl border-l border-white/20 pl-4 text-sm text-[#AFAFAF]">
          {BRAND_CONTENT.industries.mandatoryDisclaimer}
        </p>
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {INDUSTRIES.map((industry) => (
            <button
              key={industry.slug}
              type="button"
              onClick={() => onNavigate(`/industries/${industry.slug}`)}
              className="group cursor-pointer border border-white/15 bg-[#111111] p-5 text-left transition-colors hover:border-white/50"
            >
              <div className="aspect-[16/10] overflow-hidden border border-white/10 bg-[#050505]">
                <img
                  src={industry.image}
                  alt={industry.imageAlt}
                  className="h-full w-full object-cover grayscale transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p className="mt-4 font-mono text-[10px] tracking-[0.2em] text-[#AFAFAF]">
                {industry.number} • {industry.status}
              </p>
              <h2 className="mt-2 font-display text-xl text-white">{industry.title}</h2>
              <p className="mt-1 text-xs text-[#D7D7D7]">{industry.description}</p>
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (route.startsWith('/industries/')) {
    const slug = route.replace('/industries/', '')
    const industry = INDUSTRIES.find((i) => i.slug === slug)
    if (industry) {
      return (
        <div className="aintrix-container pt-28 pb-24">
          {renderBackBar(`FRONTIER INDUSTRY // ${industry.number}`)}
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-block border border-white/25 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[#D7D7D7] uppercase">
                {industry.status}
              </span>
              <h1 className="mt-4 font-display text-4xl font-medium tracking-tight text-white sm:text-5xl">
                {industry.title}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[#D7D7D7]">
                {industry.introduction}
              </p>
              <ul className="mt-6 space-y-3 border-t border-white/10 pt-5">
                {industry.focusAreas.map((area) => (
                  <li key={area} className="text-sm text-[#AFAFAF]">
                    — {area}
                  </li>
                ))}
              </ul>
              <p className="mt-8 border border-white/15 bg-[#111111] p-4 text-xs leading-relaxed text-[#AFAFAF]">
                {industry.disclaimer}
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="aspect-[16/10] overflow-hidden border border-white/15 bg-[#050505]">
                <img
                  src={industry.image}
                  alt={industry.imageAlt}
                  className="h-full w-full object-cover grayscale"
                />
              </div>
            </div>
          </div>
        </div>
      )
    }
  }

  // Venture Studio index & pathway application pages
  if (route === '/venture-studio' || route.startsWith('/venture-studio/')) {
    const slug = route === '/venture-studio' ? VENTURE_PATHWAYS[0].slug : route.replace('/venture-studio/', '')
    const pathway = VENTURE_PATHWAYS.find((p) => p.slug === slug) ?? VENTURE_PATHWAYS[0]
    return (
      <div className="aintrix-container pt-28 pb-24">
        {renderBackBar(`AINTRIX VENTURE STUDIO // ${pathway.number}`)}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h1 className="font-display text-3xl font-medium tracking-tight text-white sm:text-5xl">
              {pathway.shortLabel}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#D7D7D7] sm:text-base">
              {pathway.description}
            </p>
            <div className="mt-8 space-y-3 border-t border-white/10 pt-5">
              {VENTURE_PATHWAYS.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  className={`block w-full cursor-pointer border px-4 py-3 text-left font-mono text-xs tracking-[0.16em] uppercase transition-colors ${
                    item.slug === pathway.slug
                      ? 'border-white bg-white text-[#050505]'
                      : 'border-white/12 text-[#AFAFAF] hover:border-white/40 hover:text-white'
                  }`}
                >
                  {item.title}
                </button>
              ))}
            </div>
          </div>
          <div className="lg:col-span-7">
            <EnquiryForm
              contextTitle={`Venture Studio — ${pathway.shortLabel}`}
              defaultCategory="Venture Studio Application"
            />
          </div>
        </div>
      </div>
    )
  }

  // Company / Investors / Insights / Careers / Contact / Legal / Fallback
  if (route === '/company' || route === '/investors') {
    const isInvestors = route === '/investors'
    return (
      <div className="aintrix-container pt-28 pb-24">
        {renderBackBar(isInvestors ? 'INVESTOR RELATIONS & GOVERNANCE' : 'CORPORATE OVERVIEW')}
        <h1 className="max-w-4xl font-display text-4xl font-medium tracking-tight text-white sm:text-6xl">
          {isInvestors
            ? 'DISCIPLINED GOVERNANCE & LONG-HORIZON VENTURE ARCHITECTURE.'
            : BRAND_CONTENT.philosophy.headline}
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#D7D7D7]">
          {BRAND_CONTENT.legalName} serves as the parent venture structure overseeing operating businesses (RYZEWORKS and SHADOWS SPHERE), frontier exploration across six domains, and institutional partnerships.
        </p>
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {VENTURES.map((v) => (
            <div key={v.id} className="border border-white/15 bg-[#111111] p-6">
              <h2 className="font-display text-xl text-white">{v.name}</h2>
              <p className="mt-1 font-mono text-[10px] tracking-[0.2em] text-[#AFAFAF] uppercase">
                {v.category}
              </p>
              <p className="mt-4 text-sm text-[#D7D7D7]">{v.summary}</p>
            </div>
          ))}
        </div>
        {isInvestors && (
          <div className="mt-12 max-w-3xl">
            <EnquiryForm
              contextTitle="Investor & Governance Enquiry"
              defaultCategory="Investor Relations"
            />
          </div>
        )}
      </div>
    )
  }

  if (route === '/partners') {
    return (
      <div className="aintrix-container pt-28 pb-24">
        {renderBackBar('INSTITUTIONAL PARTNERSHIPS')}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h1 className="font-display text-4xl font-medium tracking-tight text-white sm:text-5xl">
              {BRAND_CONTENT.institutions.headline}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#D7D7D7] sm:text-base">
              {BRAND_CONTENT.institutions.summary}
            </p>
          </div>
          <div className="lg:col-span-7">
            <EnquiryForm
              contextTitle="Institutional Partnership Proposal"
              defaultCategory="Institutional Partnership"
            />
          </div>
        </div>
      </div>
    )
  }

  if (route === '/insights' || route === '/careers') {
    const isInsights = route === '/insights'
    return (
      <div className="aintrix-container pt-28 pb-24">
        {renderBackBar(isInsights ? 'AINTRIX INSIGHTS' : 'CAREERS AT AINTRIX')}
        <h1 className="font-display text-4xl font-medium tracking-tight text-white sm:text-5xl">
          {isInsights ? 'VERIFIED PUBLICATIONS & DISPATCHES.' : 'BUILDERS & ARCHITECTURAL OPERATORS.'}
        </h1>
        <div className="mt-8 max-w-2xl border border-white/15 bg-[#111111] p-7">
          <p className="font-mono text-xs tracking-[0.2em] text-[#AFAFAF] uppercase">
            {isInsights ? 'PUBLICATION STATUS' : 'POSITION AVAILABILITY'}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#D7D7D7]">
            {isInsights
              ? 'Official research articles and institutional essays will be published here upon release. Only verified publications appear in this archive.'
              : 'Verified open positions across AINTRIX, RYZEWORKS, and SHADOWS SPHERE will be listed here when active. Prospective builders may also submit via our Venture Studio pathways.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/venture-studio/join-venture')}
            className="mt-6 cursor-pointer border border-white bg-white px-5 py-2.5 font-mono text-xs font-medium tracking-[0.18em] text-[#050505] uppercase"
          >
            Explore Venture Studio →
          </button>
        </div>
      </div>
    )
  }

  if (route === '/contact') {
    return (
      <div className="aintrix-container pt-28 pb-24">
        {renderBackBar('OFFICIAL ENQUIRIES')}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h1 className="font-display text-4xl font-medium tracking-tight text-white sm:text-5xl">
              GET IN TOUCH WITH AINTRIX.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#D7D7D7]">
              Direct corporate, Venture Studio, institutional partnership, and investor enquiries for {BRAND_CONTENT.legalName}.
            </p>
          </div>
          <div className="lg:col-span-7">
            <EnquiryForm contextTitle="Official Corporate Enquiry" />
          </div>
        </div>
      </div>
    )
  }

  if (route === '/people') {
    return (
      <div className="aintrix-container pt-28 pb-24">
        {renderBackBar('LEADERSHIP & PEOPLE')}
        <h1 className="font-display text-4xl font-medium tracking-tight text-white sm:text-5xl">
          {BRAND_CONTENT.team.headline}
        </h1>
        <p className="mt-4 max-w-2xl text-sm text-[#D7D7D7]">
          {BRAND_CONTENT.team.supporting}
        </p>
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {LEADERSHIP_ROLES.map((item) => (
            <div key={item.id} className="border border-white/15 bg-[#111111] p-6">
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#AFAFAF] uppercase">
                {item.entity}
              </p>
              <h2 className="mt-2 font-display text-xl text-white">{item.role}</h2>
              <p className="mt-3 text-sm text-[#D7D7D7]">{item.focus}</p>
              <p className="mt-4 text-xs text-[#AFAFAF]">{item.statusNote}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }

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
