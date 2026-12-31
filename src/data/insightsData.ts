import type { AppRoute } from '@/data/aintrixData'

export type InsightCategory =
  | 'All Insights'
  | 'Enterprise Development'
  | 'Frontier Industries'
  | 'Research & Innovation'
  | 'Technology & Infrastructure'
  | 'Institutional Collaboration'
  | 'Company Updates'

export interface InsightArticle {
  slug: string
  number: string
  title: string
  category: Exclude<InsightCategory, 'All Insights' | 'Company Updates'>
  venture?: string
  description: string
  /** Stored as draft outline data awaiting editorial approval (not rendered as body copy). */
  proposedTopics: readonly string[]
  statusDisclaimer?: string
  relatedPageLabel: string
  relatedPageRoute: AppRoute
  editorialStatus: 'Draft Preview'
  approvalStatus: 'Pending Approval'
  publicationDate: 'Pending Approval'
  author: 'Pending Approval'
  readingTime: 'Pending Publication'
  image: string
  imageAlt: string
}

export const INSIGHTS_CATEGORIES: readonly InsightCategory[] = [
  'All Insights',
  'Enterprise Development',
  'Frontier Industries',
  'Research & Innovation',
  'Technology & Infrastructure',
  'Institutional Collaboration',
  'Company Updates',
]

export const INSIGHTS_COPY = {
  masthead: 'AINTRIX INSIGHTS',
  headline: 'Perspectives on what comes next.',
  description:
    'Exploring ideas, emerging industries, enterprise development and the systems that shape the future. Discover perspectives, research and updates from across the AINTRIX ecosystem.',
  backLabel: 'Back to Insights',
  editorialStatus: 'Draft Preview',
  approvalStatus: 'Pending Approval',
  draftPreviewNoticeLabel: 'Draft Preview Notice',
  draftPreviewNotice:
    'This article is proposed editorial content awaiting final approval. Full article copy, verified author attribution and publication date will be added upon release.',
  editorialEnquiriesLabel: 'Editorial Enquiries',
  editorialEnquiriesBody:
    'Connect with AINTRIX to discuss ideas, research or potential collaborations.',
  relatedHeading: 'More from AINTRIX Insights',
  articleLinkLabel: 'Preview Article',
  companyUpdates: {
    heading: 'Company updates',
    description:
      'Announcements, venture developments, institutional initiatives and milestones from across the AINTRIX ecosystem.',
    status:
      'No verified company announcements are currently published. Verified updates will be added as they are formally announced.',
  },
  closing: {
    headline: 'The future begins with a conversation.',
    description:
      'Connect with AINTRIX to explore ideas, opportunities and meaningful collaborations.',
    cta: 'Connect with AINTRIX',
  },
} as const

/**
 * Centralized draft data for all six AINTRIX Insights editorial articles.
 * Dates, author names, reading times, and full article bodies are intentionally
 * omitted until verified and formally approved.
 */
export const INSIGHTS_ARTICLES: readonly InsightArticle[] = [
  {
    slug: 'from-ideas-to-enterprises',
    number: '01',
    title: 'From Ideas to Enterprises',
    category: 'Enterprise Development',
    description:
      'Exploring how strategic thinking, structured development and disciplined execution can transform opportunities into sustainable enterprises.',
    proposedTopics: [
      'Identifying meaningful business opportunities',
      'Transforming ideas into enterprise structures',
      'Strategic direction and ownership',
      'Disciplined execution and operational development',
      'Building sustainable businesses through collaboration',
    ],
    relatedPageLabel: 'AINTRIX — Company',
    relatedPageRoute: '/company',
    editorialStatus: 'Draft Preview',
    approvalStatus: 'Pending Approval',
    publicationDate: 'Pending Approval',
    author: 'Pending Approval',
    readingTime: 'Pending Publication',
    image: '/assets/philosophy/aintrix.jpg',
    imageAlt: 'Monochrome black sphere representing AINTRIX enterprise development',
  },
  {
    slug: 'exploring-the-industries-of-tomorrow',
    number: '02',
    title: 'Exploring the Industries of Tomorrow',
    category: 'Frontier Industries',
    description:
      'Examining emerging opportunities across sustainable food systems, logistics, robotics, fashion, artificial intelligence and semiconductor technology.',
    proposedTopics: [
      'Sustainable food systems',
      'Logistics and trade',
      'Robotics and automation',
      'Fashion and apparel',
      'Artificial intelligence',
      'Semiconductor technology',
    ],
    statusDisclaimer:
      'These industries represent areas of exploration rather than established operating businesses, products or commercial commitments.',
    relatedPageLabel: 'Industries',
    relatedPageRoute: '/industries',
    editorialStatus: 'Draft Preview',
    approvalStatus: 'Pending Approval',
    publicationDate: 'Pending Approval',
    author: 'Pending Approval',
    readingTime: 'Pending Publication',
    image: '/assets/industries/sustainable-food.jpg',
    imageAlt: 'Illuminated architectural greenhouse interior',
  },
  {
    slug: 'bridging-research-and-enterprise',
    number: '03',
    title: 'Bridging Research and Enterprise',
    category: 'Institutional Collaboration',
    description:
      'Understanding the role of academic collaboration, applied research and student innovation in addressing real-world challenges.',
    proposedTopics: [
      'Connecting academic knowledge with enterprise development',
      'Collaborative research',
      'Student innovation',
      'Applied project development',
      'Industry engagement',
      'Pilot programmes',
      'Knowledge exchange',
    ],
    statusDisclaimer:
      'Institutional collaborations are currently explored as pilot opportunities rather than an established institutional network.',
    relatedPageLabel: 'Partners / Institutions',
    relatedPageRoute: '/partners',
    editorialStatus: 'Draft Preview',
    approvalStatus: 'Pending Approval',
    publicationDate: 'Pending Approval',
    author: 'Pending Approval',
    readingTime: 'Pending Publication',
    image: '/assets/institutions/research-lab.jpg',
    imageAlt: 'Institutional research collaboration photograph',
  },
  {
    slug: 'creative-infrastructure-foundation-for-growth',
    number: '04',
    title: 'Creative Infrastructure as a Foundation for Growth',
    category: 'Enterprise Development',
    venture: 'RYZEWORKS',
    description:
      'Exploring how brand architecture, creative systems and strategic design contribute to enterprise development.',
    proposedTopics: [
      'Creative infrastructure in business development',
      'Brand identity and architecture',
      'Strategic communication',
      'Digital and visual experiences',
      'Design systems',
      'Building consistent brand foundations',
    ],
    relatedPageLabel: 'RYZEWORKS',
    relatedPageRoute: '/ventures/ryzeworks',
    editorialStatus: 'Draft Preview',
    approvalStatus: 'Pending Approval',
    publicationDate: 'Pending Approval',
    author: 'Pending Approval',
    readingTime: 'Pending Publication',
    image: '/assets/philosophy/ryzeworks.jpg',
    imageAlt: 'Creative infrastructure editorial design sheets',
  },
  {
    slug: 'building-resilient-digital-enterprises',
    number: '05',
    title: 'Building Resilient Digital Enterprises',
    category: 'Technology & Infrastructure',
    venture: 'SHADOWS SPHERE',
    description:
      'Examining the importance of digital infrastructure, enterprise technology and operational systems in building scalable businesses.',
    proposedTopics: [
      'Enterprise technology',
      'Digital infrastructure',
      'Business process automation',
      'Enterprise software and operational systems',
      'Scalable digital platforms',
      'Long-term technological resilience',
    ],
    relatedPageLabel: 'SHADOWS SPHERE',
    relatedPageRoute: '/ventures/shadows-sphere',
    editorialStatus: 'Draft Preview',
    approvalStatus: 'Pending Approval',
    publicationDate: 'Pending Approval',
    author: 'Pending Approval',
    readingTime: 'Pending Publication',
    image: '/assets/philosophy/shadows-sphere.jpg',
    imageAlt: 'Futuristic enterprise digital systems interface',
  },
  {
    slug: 'from-possibility-to-practical-innovation',
    number: '06',
    title: 'From Possibility to Practical Innovation',
    category: 'Research & Innovation',
    description:
      'Exploring the journey from identifying meaningful problems to developing, testing and evaluating practical solutions.',
    proposedTopics: [
      'Problem identification',
      'Opportunity exploration',
      'Research and concept development',
      'Prototyping and experimentation',
      'Testing and validation',
      'Transforming innovation into practical applications',
    ],
    relatedPageLabel: 'Venture Studio',
    relatedPageRoute: '/venture-studio',
    editorialStatus: 'Draft Preview',
    approvalStatus: 'Pending Approval',
    publicationDate: 'Pending Approval',
    author: 'Pending Approval',
    readingTime: 'Pending Publication',
    image: '/assets/industries/robotics-automation.jpg',
    imageAlt: 'Robotics and automation industrial environment',
  },
]
