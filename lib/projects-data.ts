export interface ProjectItem {
  id: string
  numericId?: number
  title: string
  subtitle: string
  category: string
  status?: 'Live Product' | 'Active Build' | 'Enterprise Solution'
  featured?: boolean
  externalUrl?: string
  description: string
  longDescription: string
  image?: string
  iconName:
    | 'sparkles'
    | 'globe'
    | 'map-pin'
    | 'database'
    | 'palette'
    | 'cpu'
    | 'shield'
    | 'network'
    | 'sprout'
    | 'cloud'
    | 'smartphone'
    | 'code'
    | 'video'
  accent: string
  metrics: { label: string; value: string }[]
  features: string[]
  benefits: string[]
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'siesie-app',
    numericId: 0,
    title: 'siesie.app',
    subtitle: 'Verified Home & Business Services Marketplace',
    category: 'Flagship Platform',
    status: 'Live Product',
    featured: true,
    externalUrl: 'https://siesie.app',
    description:
      'Ghana’s trusted marketplace connecting households and businesses across Accra, Tema, and Kumasi with ID-verified service professionals—backed by upfront pricing and Mobile Money escrow protection.',
    longDescription:
      'Built and operated by Kirulabs (Dekiru Company Limited), siesie.app ("Siesie" means to fix, arrange, and put in order in Twi) solves the trust deficit in everyday maintenance and trade services. Whether booking plumbing, electrical engineering, deep cleaning, carpentry, or tiling, customers get transparent upfront quotes while payments are held safely in escrow and released to the professional’s Mobile Money (MoMo) or bank account only after job completion.',
    image: '/sc4.jpg',
    iconName: 'sparkles',
    accent: 'from-zinc-900 to-zinc-700',
    metrics: [
      { label: 'Coverage', value: 'Accra • Tema • Kumasi' },
      { label: 'Payment Safety', value: '100% Escrow Protected' },
      { label: 'Professionals', value: 'ID-Verified Vetting' },
    ],
    features: [
      'Strict National ID & Background Verification for Service Pros',
      'Automated Escrow Engine with Mobile Money (MoMo) & Bank Payouts',
      'Transparent Upfront Quoting & Scope Agreement Before Work Begins',
      'Real-Time Booking Dispatch across Plumbing, Electrical, Cleaning & Carpentry',
      'Dispute Resolution & Quality Guarantee Workflow',
      'Mobile-First Web & App Experience Engineered for Low-Latency Networks',
    ],
    benefits: [
      'Eliminates fraud and uncompleted work with milestone escrow protection',
      'Empowers skilled Ghanaian artisans with digital visibility and instant payouts',
      'Saves households and facility managers hours of vetting and price haggling',
      'Full transaction audit trail for both residential and corporate clients',
      'Scalable marketplace architecture built by Kirulabs Core Engineering',
      'Live and actively serving customers at https://siesie.app',
    ],
  },
  {
    id: 'world-community-church',
    numericId: 1,
    title: 'World Community Church',
    subtitle: 'www.worldcommunitychurch.com • Official Digital Platform',
    category: 'Web Platform',
    status: 'Live Product',
    featured: true,
    externalUrl: 'https://www.worldcommunitychurch.com',
    description:
      'Modern, responsive web platform engineered for World Community Church International (Tantra Hills, Accra)—featuring live service updates, ministry portals, and seamless mobile performance.',
    longDescription:
      'Designed and deployed by Kirulabs for World Community Church International in Tantra Hills, Accra, www.worldcommunitychurch.com delivers an inviting, fast-loading digital home for members and visitors worldwide. Built with mobile-first responsiveness, clear service schedules, leadership directories, and instant community connection.',
    image: '/sc1.jpg',
    iconName: 'globe',
    accent: 'from-zinc-900 to-zinc-700',
    metrics: [
      { label: 'Live Domain', value: 'worldcommunitychurch.com' },
      { label: 'Location', value: 'Tantra Hills, Accra' },
      { label: 'Performance', value: '99+ Mobile Speed' },
    ],
    features: [
      'Custom Responsive Design Tailored for Community & Ministry Identity',
      'Service Schedules, Location Directions & Event Announcements',
      'Fast Global CDN Hosting & SSL Security Hardening',
      'Mobile-First Navigation for Congregants on Any Device',
      'Search Engine Optimization (SEO) for Local & International Reach',
      'Direct Contact, Prayer Request & Visitor Onboarding Flows',
    ],
    benefits: [
      'Gives the organization a credible, 24/7 global digital presence',
      'Makes it effortless for new visitors to find service times and directions',
      'Loads rapidly even on mobile data networks across Ghana',
      'Showcases the quality delivered under the Kirulabs 600 Cedis Website Promo',
    ],
  },
]

const LEGACY_ALIASES: Record<string, string> = {
  '0': 'siesie-app',
  'siesie': 'siesie-app',
  'siesie.app': 'siesie-app',
  '1': 'world-community-church',
  'worldcommunitychurch': 'world-community-church',
  'worldcommunitychurch.com': 'world-community-church',
}

export function getProjectById(idOrSlug: string): ProjectItem | undefined {
  const normalized = decodeURIComponent(idOrSlug).trim().toLowerCase()
  const direct = PROJECTS.find((p) => p.id === normalized)
  if (direct) return direct

  const aliasedId = LEGACY_ALIASES[normalized]
  if (aliasedId) {
    return PROJECTS.find((p) => p.id === aliasedId)
  }
  return undefined
}
