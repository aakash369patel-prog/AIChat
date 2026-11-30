import { brand, siteUrl } from './config'

/** Shown on home + pricing-related rich results (values match backend billing config). */
const planOffers = [
  {
    name: 'Free trial',
    price: 0,
    description: 'Limited free prompts before upgrading',
  },
  {
    name: 'Starter',
    price: 1699,
    description: 'Monthly chat allowance — chat only, no image generation',
  },
  {
    name: 'Pro',
    price: 4199,
    description: 'Unlimited Gemini chat plus AI image generation',
  },
  {
    name: 'Team',
    price: 8399,
    description: 'Pro features priced for teams and shared workspaces',
  },
]

function organization() {
  return {
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: brand.name,
    url: siteUrl,
    logo: `${siteUrl}/favicon.svg`,
  }
}

function webApplication() {
  return {
    '@type': 'WebApplication',
    '@id': `${siteUrl}/#webapp`,
    name: brand.name,
    url: siteUrl,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    browserRequirements: 'Requires JavaScript',
    description:
      'Gemini-powered conversational AI chat with saved history, INR subscription billing, downloadable PDF invoices, and optional AI image generation on Pro and Team plans.',
    offers: planOffers.map((p) => ({
      '@type': 'Offer',
      name: p.name,
      price: p.price,
      priceCurrency: 'INR',
      description: p.description,
      availability: 'https://schema.org/InStock',
    })),
    featureList: [
      'Google Gemini AI chat',
      'Conversation history',
      'Free tier with prompt limits',
      'Starter, Pro, and Team INR plans',
      'Subscription invoices (PDF)',
      'Account profile and password reset',
      'AI image generation on Pro and Team',
    ],
    provider: { '@id': `${siteUrl}/#organization` },
  }
}

function webSite() {
  return {
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: brand.name,
    url: siteUrl,
    publisher: { '@id': `${siteUrl}/#organization` },
    inLanguage: 'en-US',
  }
}

function faqPage() {
  return {
    '@type': 'FAQPage',
    '@id': `${siteUrl}/#faq`,
    mainEntity: [
      {
        '@type': 'Question',
        name: `Is ${brand.name} free to try?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. You get free trial prompts before choosing a paid Starter, Pro, or Team plan in INR.',
        },
      },
      {
        '@type': 'Question',
        name: 'Which plan includes AI image generation?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Pro and Team plans include unlimited chat and AI image generation. Starter is chat-only.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I download subscription invoices?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Paid subscribers can open and download PDF invoices from the Profile and Plans pages.',
        },
      },
    ],
  }
}

const PUBLIC_GRAPH = {
  '@context': 'https://schema.org',
  '@graph': [organization(), webSite(), webApplication(), faqPage()],
}

/**
 * JSON-LD for crawlers on public marketing/auth pages.
 * Private app routes use noindex and omit graph updates.
 */
export function getStructuredData(pathname) {
  const publicPaths = new Set(['/', '/login', '/register', '/forgot-password'])
  if (!publicPaths.has(pathname)) return null
  if (pathname === '/') return PUBLIC_GRAPH
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: brand.name,
    url: `${siteUrl}${pathname === '/' ? '' : pathname}`,
    isPartOf: { '@id': `${siteUrl}/#website` },
    about: { '@id': `${siteUrl}/#webapp` },
  }
}