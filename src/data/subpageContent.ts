import type { AppRoute } from '@/data/aintrixData'

/**
 * Dedicated content module for all AINTRIX subpages.
 * Kept strictly separate from `aintrixData.ts` so the landing page is untouched.
 */

export const COMPANY_CONTENT = {
  eyebrow: '01 / COMPANY',
  title: 'About AINTRIX',
  legalName: 'AINTRIX GLOBAL PRIVATE LIMITED',
  tagline: 'Building the structures behind what comes next.',
  paragraphs: [
    'AINTRIX develops businesses by connecting ideas, people and capabilities. Through strategic direction, ownership, disciplined execution and collaboration, we work to transform opportunities into functioning enterprises.',
    'Our approach brings together engineering, creative infrastructure and shared operational capabilities to establish foundations for sustainable enterprise development.',
  ],
  philosophy: {
    label: 'Our philosophy',
    headline: 'IDEAS ARE THE BEGINNING. EXECUTION BUILDS THE FUTURE.',
    body: 'We believe that meaningful ideas require structure, execution and the right capabilities to become functioning businesses. Our approach focuses on building enterprises with a long-term perspective, bringing together people, systems and resources around shared objectives.',
  },
  principles: [
    {
      title: 'Ownership',
      content: 'Building and developing enterprises with long-term strategic direction and accountability.',
    },
    {
      title: 'Execution',
      content: 'Transforming ideas and opportunities into structured, functioning businesses.',
    },
    {
      title: 'Infrastructure',
      content: 'Developing shared capabilities that support enterprise operations and growth.',
    },
    {
      title: 'Collaboration',
      content: 'Connecting entrepreneurs, professionals and institutions to build meaningful opportunities.',
    },
    {
      title: 'Exploration',
      content: 'Studying emerging industries and evaluating their potential for future enterprise development.',
    },
  ],
  ecosystem: [
    {
      name: 'AINTRIX',
      role: 'Parent Organisation',
      subtitle: 'Parent Organisation & Enterprise Development',
      description: 'Enterprise development, strategic direction and ecosystem governance.',
      brief: [
        'AINTRIX GLOBAL PRIVATE LIMITED serves as the parent organisation focused on originating, developing and scaling multidisciplinary ventures. It brings together strategic vision, business development, innovation and shared operational capabilities to transform opportunities into structured enterprises.',
        'Through disciplined execution and collaboration, AINTRIX aims to establish sustainable foundations for businesses across emerging and established industries.',
      ],
      focusLabel: 'Core Focus',
      focusAreas: [
        'Enterprise development',
        'Strategic direction and business planning',
        'Venture building',
        'Operational infrastructure',
        'Institutional collaboration',
        'Frontier industry exploration',
      ],
      cta: 'Meet the team',
      route: '/people' as AppRoute,
    },
    {
      name: 'RYZE',
      role: 'Creative Infrastructure',
      subtitle: 'Creative Infrastructure & Brand Development • Established in 2024',
      description: 'Creative capabilities that support brand development, communication and enterprise identity.',
      brief: [
        'Established in 2024, RYZE focuses on building creative infrastructure within the AINTRIX ecosystem. It connects strategy, design, storytelling and visual communication to shape meaningful brand identities and experiences.',
        'Its approach brings creative thinking and structured execution together, establishing the visual and communication foundations that support business development and brand growth.',
      ],
      focusLabel: 'Proposed Core Focus',
      focusAreas: [
        'Brand strategy and identity',
        'Creative direction',
        'Digital experiences',
        'Media and visual communication',
        'Content development',
        'Spatial design',
      ],
      cta: 'Explore RYZE',
      route: '/ventures/ryzeworks' as AppRoute,
    },
    {
      name: 'SHADOWS',
      role: 'Enterprise Systems',
      subtitle: 'Enterprise IT & Digital Systems',
      description: 'Digital infrastructure and operational systems that support enterprise development.',
      brief: [
        'SHADOWS is the enterprise technology venture within the AINTRIX ecosystem, focused on developing digital and operational foundations for businesses.',
        'It brings together software engineering, digital infrastructure and system integration to address business requirements through technology. Its focus is on building reliable, adaptable and scalable digital environments that support enterprise operations and future growth.',
      ],
      focusLabel: 'Proposed Core Focus',
      focusAreas: [
        'Software and application development',
        'Enterprise technology',
        'Digital transformation',
        'System integration',
        'Workflow automation',
        'Digital infrastructure',
      ],
      cta: 'Explore SHADOWS',
      route: '/ventures/shadows-sphere' as AppRoute,
    },
  ],
  cta: 'Meet the team',
} as const

export interface SubpageVenture {
  id: 'ryze' | 'shadows'
  route: AppRoute
  name: string
  category: string
  established?: string
  description: string
  focusAreas: readonly string[]
  cta: string
}

export const VENTURES_CONTENT = {
  eyebrow: '02 / VENTURES',
  title: 'Our ventures',
  headline: 'Distinct capabilities. Shared direction.',
  intro:
    'AINTRIX brings together ventures with distinct areas of expertise, supported by a shared approach to structured development and disciplined execution.',
  note: 'The detailed focus areas represent proposed positioning and are subject to confirmation with venture leads before final publication.',
  items: [
    {
      id: 'ryze',
      route: '/ventures/ryzeworks' as AppRoute,
      name: 'RYZE',
      category: 'Creative Infrastructure',
      established: 'Established in 2024',
      description:
        'RYZE focuses on developing creative infrastructure within the AINTRIX ecosystem. Its role is to establish creative foundations that support how enterprises communicate, position themselves and develop their identities.',
      focusAreas: [
        'Brand development',
        'Creative direction',
        'Visual communication',
        'Design systems',
        'Creative infrastructure',
      ],
      cta: 'Enquire about RYZE',
    },
    {
      id: 'shadows',
      route: '/ventures/shadows-sphere' as AppRoute,
      name: 'SHADOWS SPHERE',
      category: 'Enterprise Systems',
      description:
        'SHADOWS SPHERE focuses on developing enterprise systems within the AINTRIX ecosystem. Its role is to establish digital and operational foundations that support businesses and their evolving requirements.',
      focusAreas: [
        'Digital infrastructure',
        'Enterprise technology',
        'Operational systems',
        'Business platforms',
        'Systems development',
      ],
      cta: 'Enquire about SHADOWS SPHERE',
    },
  ] satisfies readonly SubpageVenture[],
} as const

export interface StudioField {
  name: string
  label: string
  type: 'text' | 'email' | 'tel' | 'textarea' | 'file'
  required?: boolean
  placeholder?: string
}

export const STUDIO_COMMON_FIELDS: readonly StudioField[] = [
  { name: 'fullName', label: 'Full name', type: 'text', required: true, placeholder: 'Your full name' },
  { name: 'email', label: 'Email address', type: 'email', required: true, placeholder: 'name@organisation.com' },
  { name: 'phone', label: 'Phone number', type: 'tel', required: true, placeholder: 'Include country code' },
  { name: 'location', label: 'Location', type: 'text', required: true, placeholder: 'City, Country' },
  { name: 'currentRole', label: 'Current role or occupation', type: 'text', required: true, placeholder: 'e.g. Product Engineer, Researcher' },
  { name: 'experience', label: 'Relevant experience', type: 'textarea', required: true, placeholder: 'Summarise your relevant background and experience' },
  { name: 'source', label: 'How did you hear about AINTRIX?', type: 'text', placeholder: 'Referral, search, event, or publication' },
]

export interface StudioPathwayContent {
  slug: string
  route: AppRoute
  number: string
  title: string
  description: string
  cta: string
  additionalFields: readonly StudioField[]
}

export const VENTURE_STUDIO_CONTENT = {
  eyebrow: '03 / VENTURE STUDIO',
  headline: 'FROM POSSIBILITY TO ENTERPRISE.',
  paragraphs: [
    'The AINTRIX Venture Studio connects innovators, entrepreneurs and experienced professionals with opportunities to develop new enterprises.',
    'Whether you have an idea, want to contribute to an existing venture or intend to build a new business, the Studio provides different pathways for engagement.',
  ],
  cta: 'Choose your pathway',
  ipNotice: {
    label: 'Intellectual property notice',
    paragraphs: [
      'Applicants retain ownership of their ideas and intellectual property. Submissions are reviewed for evaluation purposes only. Applicants should avoid disclosing trade secrets or sensitive information.',
      'Any future collaboration will be subject to a separate written agreement.',
      'The complete Studio terms and intellectual property notice require legal approval.',
    ],
  },
  pathways: [
    {
      slug: 'submit-innovation',
      route: '/venture-studio/submit-innovation',
      number: '01',
      title: 'Submit an Innovation',
      description:
        'Have an idea that addresses a meaningful problem? Present your opportunity, proposed approach and current stage of development for evaluation.',
      cta: 'Submit your innovation ↗',
      additionalFields: [
        { name: 'opportunity', label: 'Opportunity', type: 'text', required: true, placeholder: 'Title or brief summary of the opportunity' },
        { name: 'problem', label: 'Problem addressed', type: 'textarea', required: true, placeholder: 'Describe the problem you are addressing' },
        { name: 'solution', label: 'Proposed solution', type: 'textarea', required: true, placeholder: 'Outline your proposed approach or solution' },
        { name: 'stage', label: 'Development stage', type: 'text', required: true, placeholder: 'Concept, research, prototype, or pilot' },
        { name: 'documents', label: 'Supporting documents', type: 'file', placeholder: 'Upload PDF, deck, or document (optional)' },
      ],
    },
    {
      slug: 'join-venture',
      route: '/venture-studio/join-venture',
      number: '02',
      title: 'Join a Venture',
      description:
        'Contribute your expertise, skills and experience to an existing venture within the AINTRIX ecosystem.',
      cta: 'Explore opportunities ↗',
      additionalFields: [
        { name: 'skills', label: 'Skills', type: 'textarea', required: true, placeholder: 'Core capabilities and technical or creative skills' },
        { name: 'function', label: 'Preferred function', type: 'text', required: true, placeholder: 'e.g. Engineering, Design, Operations' },
        { name: 'availability', label: 'Availability', type: 'text', required: true, placeholder: 'Notice period or start availability' },
        { name: 'portfolio', label: 'Portfolio or CV', type: 'text', placeholder: 'Link to portfolio, GitHub, or CV' },
        { name: 'venture', label: 'Venture of interest', type: 'text', required: true, placeholder: 'AINTRIX, RYZE, or SHADOWS' },
      ],
    },
    {
      slug: 'build-venture',
      route: '/venture-studio/build-venture',
      number: '03',
      title: 'Build a Venture',
      description:
        'Bring forward a business opportunity you want to develop through the Venture Studio.',
      cta: 'Build with AINTRIX ↗',
      additionalFields: [
        { name: 'sector', label: 'Sector', type: 'text', required: true, placeholder: 'Primary industry or domain' },
        { name: 'opportunity', label: 'Business opportunity', type: 'textarea', required: true, placeholder: 'Outline the venture thesis and target need' },
        { name: 'contribution', label: 'Contribution', type: 'textarea', required: true, placeholder: 'What you bring to building the venture' },
        { name: 'support', label: 'Support required', type: 'textarea', required: true, placeholder: 'Infrastructure, capabilities, or partnership support needed' },
        { name: 'commitment', label: 'Time commitment', type: 'text', required: true, placeholder: 'Full-time, part-time, or transition timeline' },
      ],
    },
    {
      slug: 'lead-venture',
      route: '/venture-studio/lead-venture',
      number: '04',
      title: 'Lead a Venture',
      description:
        'An opportunity for experienced professionals to express interest in leading and developing enterprises.',
      cta: 'Apply to lead ↗',
      additionalFields: [
        { name: 'leadership', label: 'Leadership experience', type: 'textarea', required: true, placeholder: 'Summary of teams, P&L, or enterprises led' },
        { name: 'sectors', label: 'Preferred sectors', type: 'text', required: true, placeholder: 'Industries aligned with your expertise' },
        { name: 'references', label: 'References', type: 'textarea', placeholder: 'Professional references (optional at initial stage)' },
        { name: 'availability', label: 'Availability', type: 'text', required: true, placeholder: 'When you are available to engage' },
      ],
    },
  ] satisfies readonly StudioPathwayContent[],
} as const

export const INSTITUTIONS_CONTENT = {
  eyebrow: '04 / INSTITUTIONS',
  headline: 'Research into practice.',
  intro:
    'AINTRIX seeks to collaborate with educational institutions, students, faculty members and industry professionals to explore opportunities, develop practical ideas and evaluate their potential through applied initiatives.',
  collaborationHeading: 'Institutional collaboration',
  collaborationBody:
    'We seek to connect academic knowledge with enterprise development through research, innovation and practical exploration.',
  pilotNote:
    'Institutional collaborations are currently explored as pilot opportunities rather than an established institutional network.',
  opportunities: [
    'Collaborative research',
    'Student innovation',
    'Applied project development',
    'Industry engagement',
    'Entrepreneurial exploration',
    'Pilot programmes',
    'Knowledge exchange',
  ],
  audiences: [
    'Colleges',
    'Universities',
    'Research institutions',
    'Faculty members',
    'Student innovators',
    'Industry partners',
  ],
  cta: 'Start a partnership',
  formFields: [
    { name: 'institutionName', label: 'Institution name', type: 'text', required: true, placeholder: 'Name of college, university, or organisation' },
    { name: 'contactPerson', label: 'Contact person', type: 'text', required: true, placeholder: 'Primary contact full name' },
    { name: 'designation', label: 'Designation', type: 'text', required: true, placeholder: 'Role or title' },
    { name: 'email', label: 'Email address', type: 'email', required: true, placeholder: 'name@institution.edu' },
    { name: 'phone', label: 'Phone number', type: 'tel', required: true, placeholder: 'Include country code' },
    { name: 'partnershipInterest', label: 'Partnership interest', type: 'text', required: true, placeholder: 'Type of pilot collaboration' },
    { name: 'programmeInterests', label: 'Programme interests', type: 'textarea', required: true, placeholder: 'Relevant areas from the seven programme opportunities' },
    { name: 'studentParticipation', label: 'Estimated student participation', type: 'text', placeholder: 'Approximate cohort or participant count' },
    { name: 'additionalInfo', label: 'Additional information', type: 'textarea', placeholder: 'Timeline, context, or specific objectives' },
  ] satisfies readonly StudioField[],
} as const

export const CAREERS_CONTENT = {
  eyebrow: '05 / CAREERS',
  headline: 'Build what comes next.',
  paragraphs: [
    'AINTRIX welcomes individuals who value ownership, disciplined execution, collaboration and long-term enterprise development.',
    'Explore opportunities to contribute across business development, creative infrastructure and enterprise systems.',
  ],
  principles: [
    { title: 'Ownership', description: 'Take responsibility for meaningful work and its outcomes.' },
    { title: 'Execution', description: 'Translate ideas into structured action.' },
    { title: 'Collaboration', description: 'Work with people across different disciplines and capabilities.' },
    { title: 'Continuous development', description: 'Develop knowledge, skills and capabilities through practical experience.' },
  ],
  entities: ['AINTRIX', 'RYZE', 'SHADOWS'],
  openingFields: [
    'Role title',
    'Department or venture',
    'Location',
    'Employment type',
    'Role overview',
    'Responsibilities',
    'Requirements',
    'Application details',
  ],
  emptyNotice:
    'There are currently no confirmed public vacancies published. When verified positions open across AINTRIX, RYZE, or SHADOWS, they will appear here with full role details.',
  cta: 'View open roles',
} as const

export const CONTACT_CONTENT = {
  eyebrow: '06 / CONTACT',
  headline: 'Start a conversation.',
  intro:
    'Connect with AINTRIX to discuss enterprise opportunities, strategic collaboration, institutional partnerships or general enquiries.',
  legalName: 'AINTRIX GLOBAL PRIVATE LIMITED',
  detailsNote:
    'Official email address, telephone number, registered office address, and corporate registration details will be published here upon confirmation.',
  categories: [
    'General enquiries',
    'Venture enquiries',
    'Venture Studio',
    'Institutional partnerships',
    'Strategic partnerships',
    'Investor enquiries',
    'Career enquiries',
    'Media and press',
  ],
  cta: 'Send enquiry',
} as const

export const FRONTIER_SUBPAGE_CONTENT = {
  eyebrow: '07 / FRONTIER INDUSTRIES',
  headline: 'Exploring what comes next.',
  intro:
    'AINTRIX studies emerging industries to understand their challenges, opportunities and potential for future enterprise development.',
  status: 'Under exploration',
  disclaimer:
    'An area AINTRIX is studying. No operating business, product or commitment exists in this area today.',
  cta: 'Collaborate with us',
  industries: [
    {
      slug: 'sustainable-food-systems',
      title: 'Sustainable Food Systems',
      subtitle: 'Closed-loop cultivation',
      description:
        'Exploring resource-efficient cultivation, sustainable production and approaches to food-system development.',
    },
    {
      slug: 'logistics-and-trade',
      title: 'Logistics & Trade',
      subtitle: 'Global movement',
      description:
        'Studying the infrastructure, coordination and systems that support the movement of goods and international trade.',
    },
    {
      slug: 'robotics-and-automation',
      title: 'Robotics & Automation',
      subtitle: 'Autonomous systems',
      description:
        'Exploring robotics, intelligent automation and technologies that could support industrial operations.',
    },
    {
      slug: 'fashion-and-apparel',
      title: 'Fashion & Apparel',
      subtitle: 'Lifestyle brands',
      description:
        'Studying opportunities in apparel, lifestyle products, brand development and associated enterprise models.',
    },
    {
      slug: 'artificial-intelligence',
      title: 'Artificial Intelligence',
      subtitle: '',
      description:
        'Exploring the potential applications of intelligent systems across enterprise operations and emerging industries.',
    },
    {
      slug: 'semiconductor-technology',
      title: 'Semiconductor Technology',
      subtitle: 'Custom silicon',
      description:
        'Studying opportunities within semiconductor technologies, computing infrastructure and related industrial capabilities.',
    },
  ],
} as const

export const PEOPLE_CONTENT = {
  eyebrow: '08 / PEOPLE',
  headline: 'The people behind AINTRIX.',
  intro:
    'Our founding team brings together distinct capabilities across enterprise development, creative infrastructure and enterprise systems.',
  entities: [
    {
      name: 'AINTRIX',
      focus: 'Strategic direction, venture development and ecosystem governance.',
    },
    {
      name: 'RYZE',
      focus: 'Creative infrastructure and brand development.',
    },
    {
      name: 'SHADOWS',
      focus: 'Enterprise technology, digital infrastructure and operational capabilities.',
    },
  ],
  profileSchemaNote:
    'Verified individual leadership profiles will be published here once approved by AINTRIX leadership. Each confirmed profile will include:',
  profileFields: [
    'Full name',
    'Designation',
    'Professional biography',
    'Areas of responsibility',
    'Professional background',
    'LinkedIn profile, where available',
  ],
  cta: 'Contact our team',
} as const

export const INVESTORS_CONTENT = {
  eyebrow: '09 / INVESTORS & STRATEGIC PARTNERS',
  headline: 'Building enterprises with a long-term perspective.',
  paragraphs: [
    'AINTRIX focuses on structured enterprise development, strategic direction and disciplined execution across its ecosystem.',
    'We welcome enquiries from investors and strategic partners interested in exploring potential opportunities for collaboration.',
  ],
  corporateProfile: [
    'AINTRIX GLOBAL PRIVATE LIMITED',
    'Corporate structure',
    'Enterprise development approach',
    'Venture portfolio',
    'Governance',
    'Strategic direction',
  ],
  enquiriesBody:
    "For further information regarding AINTRIX's corporate profile and potential collaboration opportunities, contact the organisation directly.",
  portalNotice:
    'No investor portal is included in Phase 1. Confidential investor material is shared manually following direct review.',
  cta: 'Investor enquiry',
} as const

export const INSIGHTS_CONTENT = {
  eyebrow: '10 / INSIGHTS',
  headline: 'Perspectives on what comes next.',
  intro:
    'Explore perspectives, developments and updates across enterprise development, innovation, creative infrastructure and emerging industries.',
  categories: [
    'Enterprise development',
    'Innovation and research',
    'Creative infrastructure',
    'Enterprise technology',
    'Frontier industries',
    'AINTRIX updates',
  ],
  emptyNotice:
    'Published articles will appear here once released. Each verified publication will include a title, publication date, category, short summary, article content, and reading time.',
  cta: 'Explore insights',
} as const
