export type AppRoute =
  | '/'
  | '/company'
  | '/ventures'
  | '/ventures/ryzeworks'
  | '/ventures/shadows-sphere'
  | '/industries'
  | `/industries/${string}`
  | '/venture-studio'
  | `/venture-studio/${string}`
  | '/people'
  | '/partners'
  | '/investors'
  | '/insights'
  | '/careers'
  | '/contact'
  | '/privacy'
  | '/terms'
  | '/accessibility'

export interface VentureSpec {
  id: 'aintrix' | 'ryzeworks' | 'shadows-sphere'
  name: string
  category: string
  established?: string
  route: AppRoute
  summary: string
  architecturalIdentity: string
  pillars: string[]
}

export interface IndustrySpec {
  number: string
  slug: string
  title: string
  description: string
  image: string
  imageAlt: string
  status: 'UNDER EXPLORATION'
  disclaimer: string
  introduction: string
  focusAreas: string[]
}

export interface VenturePathwaySpec {
  number: string
  slug: string
  title: string
  shortLabel: string
  description: string
  ctaLabel: string
  route: AppRoute
  architectureNote: string
}

export interface LeadershipRoleSpec {
  id: string
  role: string
  entity: string
  focus: string
  responsibilities: string[]
  statusNote: string
}

export const BRAND_CONTENT = {
  legalName: 'AINTRIX GLOBAL PRIVATE LIMITED',
  shortName: 'AINTRIX',
  hero: {
    label: 'A GLOBAL VENTURE COMPANY',
    headline: 'WE BUILD THE STRUCTURES\nBEHIND WHAT COMES NEXT.',
    supporting:
      'An ecosystem of businesses, innovators and opportunities. Built through ownership, execution and collaboration.',
    primaryCta: 'EXPLORE AINTRIX',
    secondaryCta: 'DISCOVER OUR VENTURES',
    scrollIndicator: 'SCROLL TO EXPLORE',
  },
  philosophy: {
    label: 'OUR PHILOSOPHY',
    headline: 'IDEAS ARE THE BEGINNING.\nEXECUTION BUILDS THE FUTURE.',
    body: 'AINTRIX builds and develops businesses by connecting ideas, people and capabilities. Through ownership, disciplined execution and collaboration, we work to transform opportunities into functioning enterprises. Our approach brings together engineering, creative infrastructure and shared operational capabilities to establish the foundations for sustainable business growth.',
  },
  ecosystem: {
    label: 'THE AINTRIX ECOSYSTEM',
    headline: 'A PLATFORM TO\nBUILD MULTIPLE BUSINESSES.',
    supporting:
      'Three distinct organisations connected by a shared vision of enterprise development, creative infrastructure and technological execution.',
  },
  industries: {
    label: 'OUR FRONTIER INDUSTRIES',
    headline: 'BUILDING THE\nNEXT INDUSTRIES.',
    mandatoryDisclaimer:
      'An area AINTRIX is studying. No operating business, product or commitment exists in this area today.',
  },
  ventureStudio: {
    label: 'AINTRIX VENTURE STUDIO',
    headline: 'FROM POSSIBILITY\nTO ENTERPRISE.',
    supporting:
      'The AINTRIX Venture Studio brings together innovators, founders and experienced operators to explore opportunities and develop new enterprises.',
  },
  institutions: {
    label: 'INSTITUTIONAL PARTNERSHIPS',
    headline: 'Research into practice.',
    cta: 'Partner with us',
    summary:
      'AINTRIX seeks to collaborate with colleges, universities, students, faculty and institutional partners to explore research opportunities, develop pilot initiatives and connect knowledge with practical enterprise development.',
    provides: [
      'Structured venture methodology and architectural execution frameworks',
      'Access to ecosystem mentorship across RYZEWORKS and SHADOWS SPHERE',
      'Joint pilot scoping and institutional collaboration pathways',
    ],
    contributes: [
      'Student engagement and interdisciplinary research talent',
      'Academic insight, domain facilities, and institutional stewardship',
      'Coordinated programme participation and applied problem discovery',
    ],
    process: [
      'Initial institutional alignment and shared focus definition',
      'Structured student and faculty engagement across seven programme areas',
      'Pilot opportunity scoping and venture-studio transition review',
    ],
  },
  team: {
    label: 'FOUNDING TEAM',
    headline: 'The People Behind AINTRIX',
    supporting:
      'The founding team brings together the capabilities and expertise behind AINTRIX’s enterprise-building vision.',
  },
  closing: {
    headline: 'THE FUTURE IS\nSOMETHING WE BUILD.',
    supporting: 'Build with AINTRIX.',
    primaryCta: 'BUILD WITH AINTRIX.',
    secondaryCta: 'GET IN TOUCH.',
  },
} as const

export const VENTURES: VentureSpec[] = [
  {
    id: 'aintrix',
    name: 'AINTRIX',
    category: 'Parent Organisation & Enterprise Development',
    route: '/company',
    summary:
      'Building and developing enterprises through strategic direction, ownership and disciplined execution.',
    architecturalIdentity: 'Central monumental tower & cantilevered headquarters core.',
    pillars: [
      'Enterprise development',
      'Strategic direction and business planning',
      'Venture building',
      'Operational infrastructure',
      'Institutional collaboration',
      'Frontier industry exploration',
    ],
  },
  {
    id: 'ryzeworks',
    name: 'RYZEWORKS',
    category: 'Creative Infrastructure & Brand Development',
    established: 'Established: 2024.',
    route: '/ventures/ryzeworks',
    summary:
      'Developing creative infrastructure within the AINTRIX ecosystem.',
    architecturalIdentity: 'Brushed silver architectural wing, modern glass facade & horizontal structural rhythm.',
    pillars: [
      'Brand strategy and identity',
      'Creative direction',
      'Digital experiences',
      'Media and visual communication',
      'Content development',
      'Spatial design',
    ],
  },
  {
    id: 'shadows-sphere',
    name: 'SHADOWS SPHERE',
    category: 'Enterprise IT & Digital Systems',
    route: '/ventures/shadows-sphere',
    summary:
      'Establishing digital and operational foundations that support businesses.',
    architecturalIdentity: 'Dark metallic monumental volumes, recessed openings & vertical structural authority.',
    pillars: [
      'Software and application development',
      'Enterprise technology',
      'Digital transformation',
      'System integration',
      'Workflow automation',
      'Digital infrastructure',
    ],
  },
]

export const INDUSTRIES: IndustrySpec[] = [
  {
    number: '01',
    slug: 'sustainable-food-systems',
    title: 'SUSTAINABLE FOOD SYSTEMS',
    description: 'Closed-loop cultivation.',
    image: '/assets/industries/sustainable-food.jpg',
    imageAlt: 'Monochrome futuristic greenhouse and closed-loop agricultural architecture',
    status: 'UNDER EXPLORATION',
    disclaimer: BRAND_CONTENT.industries.mandatoryDisclaimer,
    introduction:
      'Studying controlled-environment architectural cultivation, water-efficient closed-loop nutrient cycles, and resilient urban food production structures.',
    focusAreas: [
      'Controlled-environment architectural cultivation',
      'Closed-loop water and resource circularity',
      'Modular agricultural infrastructure design',
    ],
  },
  {
    number: '02',
    slug: 'logistics-and-trade',
    title: 'LOGISTICS & TRADE',
    description: 'Global movement.',
    image: '/assets/industries/logistics-trade.jpg',
    imageAlt: 'Monochrome modern logistics terminal and transport infrastructure architecture',
    status: 'UNDER EXPLORATION',
    disclaimer: BRAND_CONTENT.industries.mandatoryDisclaimer,
    introduction:
      'Studying physical and digital freight coordination architectures that streamline regional and global movement of industrial goods.',
    focusAreas: [
      'Automated freight terminal architecture',
      'Cross-border supply corridor visibility',
      'High-efficiency port and hub coordination',
    ],
  },
  {
    number: '03',
    slug: 'robotics-and-automation',
    title: 'ROBOTICS & AUTOMATION',
    description: 'Autonomous systems.',
    image: '/assets/industries/robotics-automation.jpg',
    imageAlt: 'Monochrome industrial robotic arms inside an automated architectural environment',
    status: 'UNDER EXPLORATION',
    disclaimer: BRAND_CONTENT.industries.mandatoryDisclaimer,
    introduction:
      'Studying precision electromechanical systems and autonomous operational cells engineered for structured industrial environments.',
    focusAreas: [
      'Autonomous industrial manipulation systems',
      'Human-safe architectural factory workflows',
      'Deterministic hardware-software integration',
    ],
  },
  {
    number: '04',
    slug: 'fashion-and-apparel',
    title: 'FASHION & APPAREL',
    description: 'Lifestyle brands.',
    image: '/assets/industries/fashion-apparel.jpg',
    imageAlt: 'Monochrome minimalist luxury fashion editorial and architectural retail gallery',
    status: 'UNDER EXPLORATION',
    disclaimer: BRAND_CONTENT.industries.mandatoryDisclaimer,
    introduction:
      'Studying material-first apparel design, enduring monochrome lifestyle identity, and architectural retail spatial experiences.',
    focusAreas: [
      'Architectural retail and gallery environments',
      'Precision textile engineering and sourcing',
      'Enduring brand-led consumer infrastructure',
    ],
  },
  {
    number: '05',
    slug: 'artificial-intelligence',
    title: 'ARTIFICIAL INTELLIGENCE',
    description: 'Artificial intelligence.',
    image: '/assets/industries/artificial-intelligence.jpg',
    imageAlt: 'Monochrome computational infrastructure and geometric artificial intelligence architecture',
    status: 'UNDER EXPLORATION',
    disclaimer: BRAND_CONTENT.industries.mandatoryDisclaimer,
    introduction:
      'Studying applied computational architectures, enterprise decision infrastructure, and domain-specific intelligence systems.',
    focusAreas: [
      'Applied enterprise computational infrastructure',
      'Structured workflow intelligence and tooling',
      'High-reliability model evaluation systems',
    ],
  },
  {
    number: '06',
    slug: 'semiconductor-technology',
    title: 'SEMICONDUCTOR TECHNOLOGY',
    description: 'Custom silicon.',
    image: '/assets/industries/semiconductor-tech.jpg',
    imageAlt: 'Monochrome silicon wafer geometry and architectural semiconductor cleanroom structure',
    status: 'UNDER EXPLORATION',
    disclaimer: BRAND_CONTENT.industries.mandatoryDisclaimer,
    introduction:
      'Studying custom silicon architecture, cleanroom fabrication ecosystems, and next-generation compute substrate design.',
    focusAreas: [
      'Application-specific silicon architecture',
      'Cleanroom infrastructure and design tooling',
      'Long-horizon domestic semiconductor capability',
    ],
  },
]

export const VENTURE_PATHWAYS: VenturePathwaySpec[] = [
  {
    number: '01',
    slug: 'submit-innovation',
    title: '01 — SUBMIT AN INNOVATION',
    shortLabel: 'SUBMIT AN INNOVATION',
    description:
      'Share an innovative idea, identify a problem and present a proposed solution.',
    ctaLabel: 'SUBMIT INNOVATION BRIEF',
    route: '/venture-studio/submit-innovation',
    architectureNote: 'Concept intake & structural feasibility review',
  },
  {
    number: '02',
    slug: 'join-venture',
    title: '02 — JOIN A VENTURE',
    shortLabel: 'JOIN A VENTURE',
    description:
      'Bring your skills, expertise and experience to an existing venture within the AINTRIX ecosystem.',
    ctaLabel: 'EXPLORE STUDIO ROLES',
    route: '/venture-studio/join-venture',
    architectureNote: 'Multidisciplinary execution & builder integration',
  },
  {
    number: '03',
    slug: 'build-venture',
    title: '03 — BUILD A VENTURE',
    shortLabel: 'BUILD A VENTURE',
    description:
      'Explore the opportunity to develop and establish a new business within the Venture Studio.',
    ctaLabel: 'INITIATE VENTURE BUILD',
    route: '/venture-studio/build-venture',
    architectureNote: 'Co-creation, prototyping & operational launch',
  },
  {
    number: '04',
    slug: 'lead-venture',
    title: '04 — LEAD A VENTURE',
    shortLabel: 'LEAD A VENTURE',
    description:
      'Bring your leadership and operational experience to the development and management of a venture.',
    ctaLabel: 'APPLY FOR LEADERSHIP',
    route: '/venture-studio/lead-venture',
    architectureNote: 'Executive stewardship & enterprise scaling',
  },
]

export const LEADERSHIP_ROLES: LeadershipRoleSpec[] = [
  {
    id: 'aintrix-core',
    role: 'Founding Leadership — Parent Architecture',
    entity: 'AINTRIX GLOBAL PRIVATE LIMITED',
    focus: 'Long-term venture architecture, capital discipline, and ecosystem governance.',
    responsibilities: [
      'Defining multi-decade venture building principles and frontier exploration mandates',
      'Overseeing institutional partnerships and Venture Studio structural pathways',
      'Guiding cohesive governance across operating and emerging businesses',
    ],
    statusNote: 'Verified individual biographies and approved portraits will be published upon official release.',
  },
  {
    id: 'ryzeworks-lead',
    role: 'Venture Leadership — Creative Infrastructure',
    entity: 'RYZEWORKS (Established 2024)',
    focus: 'Brand architecture, spatial design systems, and creative infrastructure execution.',
    responsibilities: [
      'Directing visual identity systems and architectural storytelling infrastructure',
      'Supporting brand and creative foundations across AINTRIX ecosystem ventures',
      'Advancing multidisciplinary creative execution standards',
    ],
    statusNote: 'Verified individual biographies and approved portraits will be published upon official release.',
  },
  {
    id: 'shadows-lead',
    role: 'Venture Leadership — Enterprise Systems',
    entity: 'SHADOWS SPHERE',
    focus: 'Enterprise systems architecture, resilient digital platforms, and operational tooling.',
    responsibilities: [
      'Architecting scalable enterprise software and systems foundations',
      'Ensuring engineering discipline, security, and operational reliability',
      'Building core technology infrastructure for ecosystem ventures',
    ],
    statusNote: 'Verified individual biographies and approved portraits will be published upon official release.',
  },
]

export const NAV_ITEMS: { label: string; route: AppRoute; sectionId?: string }[] = [
  { label: 'Home', route: '/', sectionId: 'hero' },
  { label: 'Company', route: '/company', sectionId: 'philosophy' },
  { label: 'Ventures', route: '/ventures', sectionId: 'ecosystem' },
  { label: 'Industries', route: '/industries', sectionId: 'industries' },
  { label: 'Venture Studio', route: '/venture-studio', sectionId: 'venture-studio' },
  { label: 'People', route: '/people', sectionId: 'founding-team' },
  { label: 'Partners', route: '/partners', sectionId: 'institutions' },
  { label: 'Insights', route: '/insights' },
  { label: 'Careers', route: '/careers' },
  { label: 'Contact', route: '/contact' },
]
