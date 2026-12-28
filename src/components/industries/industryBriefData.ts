import type { IndustrySpec } from '@/data/aintrixData'

export type BriefVisualMode =
  | 'hero'
  | 'strip'
  | 'mask'
  | 'stack'
  | 'zoom'
  | 'gather'

export interface BriefChapter {
  number: string
  heading: string
  body: string
  note?: string
  image: string
  objectPosition?: string
  mode: BriefVisualMode
  caption: string
}

export interface IndustryBriefStory {
  slug: string
  eyebrow: string
  headline: string
  lead: string
  chapters: BriefChapter[]
}

const IMG = {
  food: '/assets/industries/sustainable-food.jpg',
  logistics: '/assets/industries/logistics-trade.jpg',
  robotics: '/assets/industries/robotics-automation.jpg',
  fashion: '/assets/industries/fashion-apparel.jpg',
  ai: '/assets/industries/artificial-intelligence.jpg',
  semi: '/assets/industries/semiconductor-tech.jpg',
} as const

/**
 * Reusable 6-chapter editorial stories for all Frontier Industries.
 * General educational context is paired strictly with AINTRIX's approved
 * exploration framing — no unverified operating claims or commitments.
 */
const BRIEF_STORIES: Record<string, IndustryBriefStory> = {
  'sustainable-food-systems': {
    slug: 'sustainable-food-systems',
    eyebrow: '01 / Industry Brief',
    headline: 'Sustainable food systems',
    lead: 'How closed-loop engineering, controlled environments, and resource circularity are reshaping resilient food production.',
    chapters: [
      {
        number: '01',
        heading: 'About sustainable food systems',
        body: 'Global agriculture faces compounding pressure from arable land limits, shifting climate patterns, and long cold-chain transport. Sustainable food systems redesign production as a resilient, low-waste network placed closer to the communities it serves.',
        image: IMG.food,
        objectPosition: '50% 45%',
        mode: 'hero',
        caption: 'Controlled-environment greenhouse architecture',
      },
      {
        number: '02',
        heading: 'Closed-loop cultivation',
        body: 'In a closed-loop facility, water, nutrients, and thermal energy circulate within a sealed architectural envelope rather than escaping into soil or runoff. Evaporation is captured, filtered, and returned to root zones with precise dosing.',
        image: IMG.robotics,
        objectPosition: '50% 50%',
        mode: 'strip',
        caption: 'Automated nutrient and climate regulation',
      },
      {
        number: '03',
        heading: 'Controlled-environment agriculture',
        body: 'Vertical racks, adaptive full-spectrum lighting, and environmental telemetry decouple harvests from seasonal volatility. Consistent microclimates enable predictable yield planning inside urban and peri-urban envelopes.',
        image: IMG.food,
        objectPosition: '25% 55%',
        mode: 'mask',
        caption: 'Modular interior growing geometry',
      },
      {
        number: '04',
        heading: 'Resource and water efficiency',
        body: 'Recirculating hydroponic and aeroponic architectures can substantially reduce freshwater withdrawals per kilogram produced compared with open-field irrigation, while minimizing chemical drift and post-harvest spoilage.',
        image: IMG.logistics,
        objectPosition: '50% 50%',
        mode: 'stack',
        caption: 'Shortened distribution from harvest to destination',
      },
      {
        number: '05',
        heading: 'Future agricultural systems',
        body: 'The next generation integrates architectural design, robotics, and applied sensing so facilities behave less like conventional farms and more like disciplined, high-reliability biological infrastructure.',
        image: IMG.semi,
        objectPosition: '50% 50%',
        mode: 'zoom',
        caption: 'Instrumentation and environmental compute layers',
      },
      {
        number: '06',
        heading: 'AINTRIX exploration focus',
        body: 'AINTRIX is studying controlled-environment cultivation, closed-loop water circularity, and the capital and operating economics required for modular agricultural infrastructure. No operating business, product, or commitment exists in this area today.',
        note: 'Status: Under exploration',
        image: IMG.food,
        objectPosition: '50% 45%',
        mode: 'gather',
        caption: 'Closed-loop cultivation — Research study',
      },
    ],
  },

  'logistics-and-trade': {
    slug: 'logistics-and-trade',
    eyebrow: '02 / Industry Brief',
    headline: 'Logistics & trade',
    lead: 'Physical terminals, automated warehousing, and digital coordination layers powering global industrial movement.',
    chapters: [
      {
        number: '01',
        heading: 'About logistics & global trade',
        body: 'Modern trade relies on synchronized physical corridors and shared data protocols linking raw inputs, manufacturing hubs, ports, and final delivery networks across borders.',
        image: IMG.logistics,
        objectPosition: '50% 50%',
        mode: 'hero',
        caption: 'Intermodal freight terminal infrastructure',
      },
      {
        number: '02',
        heading: 'Supply chain infrastructure',
        body: 'Ports, rail interchanges, and regional consolidation hubs determine throughput resilience. Architectural layouts designed around continuous flow reduce dwell time and transfer bottlenecks.',
        image: IMG.food,
        objectPosition: '50% 50%',
        mode: 'strip',
        caption: 'High-bay structural corridor systems',
      },
      {
        number: '03',
        heading: 'Intelligent warehousing',
        body: 'Dense automated storage, real-time inventory indexing, and predictable dock scheduling transform warehouses from passive holding rooms into dynamic sorting engines.',
        image: IMG.robotics,
        objectPosition: '50% 50%',
        mode: 'mask',
        caption: 'Autonomous fulfillment and handling cells',
      },
      {
        number: '04',
        heading: 'Transportation & distribution',
        body: 'Balancing ocean, rail, air, and last-mile fleets requires continuous trade-offs among transit time, energy intensity, container utilization, and customs clearance reliability.',
        image: IMG.logistics,
        objectPosition: '70% 40%',
        mode: 'stack',
        caption: 'Cross-border freight routing corridors',
      },
      {
        number: '05',
        heading: 'Digital supply chain technologies',
        body: 'Unified visibility layers replace fragmented spreadsheets and manual reconciliation—linking bills of lading, carrier telemetry, and exception workflows inside one auditable ledger.',
        image: IMG.ai,
        objectPosition: '50% 50%',
        mode: 'zoom',
        caption: 'Routing intelligence and coordination software',
      },
      {
        number: '06',
        heading: 'AINTRIX exploration focus',
        body: 'AINTRIX is studying automated freight terminal architecture, cross-border corridor visibility, and high-efficiency hub coordination. No operating business, product, or commitment exists in this area today.',
        note: 'Status: Under exploration',
        image: IMG.logistics,
        objectPosition: '50% 50%',
        mode: 'gather',
        caption: 'Global movement — Research study',
      },
    ],
  },

  'robotics-and-automation': {
    slug: 'robotics-and-automation',
    eyebrow: '03 / Industry Brief',
    headline: 'Robotics & automation',
    lead: 'Precision electromechanical systems and autonomous operational cells engineered for structured industrial work.',
    chapters: [
      {
        number: '01',
        heading: 'About robotics & automation',
        body: 'Industrial automation blends precision mechanics, real-time sensing, and deterministic control software to execute repeatable physical tasks reliably at scale.',
        image: IMG.robotics,
        objectPosition: '50% 50%',
        mode: 'hero',
        caption: 'Articulated industrial robotics cell',
      },
      {
        number: '02',
        heading: 'Industrial robotics',
        body: 'Multi-axis manipulators, precision actuators, and vision-guided grippers handle welding, assembly, inspection, and material transfer with sub-millimeter repeatability.',
        image: IMG.semi,
        objectPosition: '50% 50%',
        mode: 'strip',
        caption: 'Precision control hardware and compute modules',
      },
      {
        number: '03',
        heading: 'Intelligent manufacturing',
        body: 'Connecting robotic cells to live production telemetry enables predictive maintenance, automated quality verification, and rapid changeover between product runs.',
        image: IMG.logistics,
        objectPosition: '50% 50%',
        mode: 'mask',
        caption: 'Structured factory throughput corridors',
      },
      {
        number: '04',
        heading: 'Autonomous systems',
        body: 'Moving beyond demonstrations requires dependable fleet coordination, graceful failure handling, clear maintenance economics, and measurable uptime in real operating environments.',
        image: IMG.ai,
        objectPosition: '50% 50%',
        mode: 'stack',
        caption: 'Perception and planning software layers',
      },
      {
        number: '05',
        heading: 'Human-machine collaboration',
        body: 'Modern factory architectures pair autonomous machines with human operators—offloading strenuous or hazardous repetition while keeping oversight, judgment, and exception handling clear.',
        image: IMG.robotics,
        objectPosition: '30% 45%',
        mode: 'zoom',
        caption: 'Human-safe collaborative workcells',
      },
      {
        number: '06',
        heading: 'AINTRIX exploration focus',
        body: 'AINTRIX is studying autonomous industrial manipulation, human-safe architectural workflows, and deterministic hardware-software integration. No operating business, product, or commitment exists in this area today.',
        note: 'Status: Under exploration',
        image: IMG.robotics,
        objectPosition: '50% 50%',
        mode: 'gather',
        caption: 'Autonomous systems — Research study',
      },
    ],
  },

  'fashion-and-apparel': {
    slug: 'fashion-and-apparel',
    eyebrow: '04 / Industry Brief',
    headline: 'Fashion & apparel',
    lead: 'Material-first garment systems, enduring visual identity, and circular retail infrastructure.',
    chapters: [
      {
        number: '01',
        heading: 'About fashion & apparel',
        body: 'Apparel intersects cultural identity, tactile material craft, and complex global manufacturing. Designing brand, product, and distribution as a single coherent system unlocks both quality and restraint.',
        image: IMG.fashion,
        objectPosition: '50% 35%',
        mode: 'hero',
        caption: 'Minimalist architectural retail gallery',
      },
      {
        number: '02',
        heading: 'Sustainable materials',
        body: 'Material selection shapes the largest share of a garment’s footprint. Durable natural fibers, recycled weaves, and low-impact dyeing processes prioritize longevity over disposable cycles.',
        image: IMG.food,
        objectPosition: '50% 50%',
        mode: 'strip',
        caption: 'Closed-loop resource thinking applied to textiles',
      },
      {
        number: '03',
        heading: 'Modern manufacturing technologies',
        body: 'Precision pattern cutting, small-batch digital knitting, and integrated demand planning reduce overproduction while maintaining sharp construction tolerances.',
        image: IMG.robotics,
        objectPosition: '50% 50%',
        mode: 'mask',
        caption: 'Automated precision cutting and fabrication',
      },
      {
        number: '04',
        heading: 'Textile innovation',
        body: 'Next-generation weaves combine breathability, structural drape, weather resistance, and abrasion durability—engineered to improve with wear rather than degrade after a single season.',
        image: IMG.fashion,
        objectPosition: '60% 60%',
        mode: 'stack',
        caption: 'Tactile material architecture and silhouette study',
      },
      {
        number: '05',
        heading: 'Circular fashion systems',
        body: 'Repair programs, modular hardware, mono-material construction, and resale infrastructure extend garment lifecycles and keep high-value fibers circulating.',
        image: IMG.logistics,
        objectPosition: '50% 50%',
        mode: 'zoom',
        caption: 'Direct-to-community fulfillment architecture',
      },
      {
        number: '06',
        heading: 'AINTRIX exploration focus',
        body: 'AINTRIX is studying architectural retail environments, precision textile sourcing, and enduring brand-led consumer infrastructure. No operating business, product, or commitment exists in this area today.',
        note: 'Status: Under exploration',
        image: IMG.fashion,
        objectPosition: '50% 35%',
        mode: 'gather',
        caption: 'Lifestyle brands — Research study',
      },
    ],
  },

  'artificial-intelligence': {
    slug: 'artificial-intelligence',
    eyebrow: '05 / Industry Brief',
    headline: 'Artificial intelligence',
    lead: 'Applied computational architectures, structured workflow intelligence, and reliable evaluation systems.',
    chapters: [
      {
        number: '01',
        heading: 'About artificial intelligence',
        body: 'Modern artificial intelligence enables software to parse unstructured context, identify patterns across vast datasets, and assist human decision-making inside complex domains.',
        image: IMG.ai,
        objectPosition: '50% 50%',
        mode: 'hero',
        caption: 'Computational corridor and inference geometry',
      },
      {
        number: '02',
        heading: 'Machine learning & intelligent systems',
        body: 'Combining statistical modeling, neural architectures, and deterministic guardrails turns raw signals into structured, repeatable operational outputs.',
        image: IMG.semi,
        objectPosition: '50% 50%',
        mode: 'strip',
        caption: 'Underlying compute silicon and memory bandwidth',
      },
      {
        number: '03',
        heading: 'Enterprise applications',
        body: 'Highest-value deployments embed narrow, verifiable models directly inside existing workflows—document synthesis, anomaly detection, planning, and technical retrieval.',
        image: IMG.logistics,
        objectPosition: '50% 50%',
        mode: 'mask',
        caption: 'Real-world operational systems integration',
      },
      {
        number: '04',
        heading: 'Data-driven technologies',
        body: 'Model quality is bounded by data lineage, clean instrumentation, and domain-specific curation. Well-governed feedback loops continuously raise accuracy and trust.',
        image: IMG.ai,
        objectPosition: '50% 70%',
        mode: 'stack',
        caption: 'Layered inference pipelines and telemetry',
      },
      {
        number: '05',
        heading: 'Responsible AI development',
        body: 'Rigorous evaluation benchmarks, clear audit trails, human-in-the-loop escalation, and transparent boundaries separate dependable systems from brittle demonstrations.',
        image: IMG.robotics,
        objectPosition: '50% 50%',
        mode: 'zoom',
        caption: 'Verified safety boundaries and system reliability',
      },
      {
        number: '06',
        heading: 'AINTRIX exploration focus',
        body: 'AINTRIX is studying applied enterprise computational infrastructure, structured workflow intelligence, and high-reliability evaluation systems. No operating business, product, or commitment exists in this area today.',
        note: 'Status: Under exploration',
        image: IMG.ai,
        objectPosition: '50% 50%',
        mode: 'gather',
        caption: 'Artificial intelligence — Research study',
      },
    ],
  },

  'semiconductor-technology': {
    slug: 'semiconductor-technology',
    eyebrow: '06 / Industry Brief',
    headline: 'Semiconductor technology',
    lead: 'Purpose-built silicon architecture, cleanroom fabrication ecosystems, and next-generation compute substrates.',
    chapters: [
      {
        number: '01',
        heading: 'About semiconductor technology',
        body: 'Integrated circuits underpin every modern system—from industrial control and communications to high-density cloud compute and autonomous sensing.',
        image: IMG.semi,
        objectPosition: '50% 50%',
        mode: 'hero',
        caption: 'Silicon wafer geometry and fabrication architecture',
      },
      {
        number: '02',
        heading: 'Integrated circuits',
        body: 'Etching billions of microscopic transistors onto ultra-pure crystalline silicon requires extreme precision in lithography, materials chemistry, and thermal management.',
        image: IMG.ai,
        objectPosition: '50% 50%',
        mode: 'strip',
        caption: 'Parallel compute topology and interconnects',
      },
      {
        number: '03',
        heading: 'Custom silicon',
        body: 'When general-purpose processors hit power or latency ceilings, application-specific architectures (ASICs and accelerators) align hardware directly to the shape of the workload.',
        image: IMG.semi,
        objectPosition: '30% 45%',
        mode: 'mask',
        caption: 'Domain-specific die and packaging geometry',
      },
      {
        number: '04',
        heading: 'Chip design & manufacturing',
        body: 'Bringing custom silicon from specification to wafer involves electronic design automation, formal verification, foundry orchestration, advanced packaging, and yield testing.',
        image: IMG.robotics,
        objectPosition: '50% 50%',
        mode: 'stack',
        caption: 'High-precision cleanroom automation',
      },
      {
        number: '05',
        heading: 'Future computing infrastructure',
        body: 'Chiplets, optical interconnects, and energy-aware memory hierarchies define the roadmap as compute density scales under tightening thermal and energy budgets.',
        image: IMG.logistics,
        objectPosition: '50% 50%',
        mode: 'zoom',
        caption: 'Resilient global hardware supply corridors',
      },
      {
        number: '06',
        heading: 'AINTRIX exploration focus',
        body: 'AINTRIX is studying application-specific silicon architecture, cleanroom infrastructure ecosystems, and long-horizon domestic capability. No operating business, product, or commitment exists in this area today.',
        note: 'Status: Under exploration',
        image: IMG.semi,
        objectPosition: '50% 50%',
        mode: 'gather',
        caption: 'Custom silicon — Research study',
      },
    ],
  },
}

export function getIndustryBriefStory(industry: IndustrySpec): IndustryBriefStory {
  return (
    BRIEF_STORIES[industry.slug] ?? {
      slug: industry.slug,
      eyebrow: `${industry.number} / Industry Brief`,
      headline: industry.title.toLowerCase(),
      lead: industry.description,
      chapters: [
        {
          number: '01',
          heading: industry.title.toLowerCase(),
          body: industry.introduction,
          image: industry.image,
          mode: 'hero',
          caption: industry.description,
        },
      ],
    }
  )
}
