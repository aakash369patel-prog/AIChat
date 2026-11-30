import { brand } from '../brand'

/** Public site URL for canonical/OG links (set in frontend `.env`). */
export const siteUrl = (import.meta.env.VITE_SITE_URL || 'https://your-domain.com').replace(
  /\/$/,
  '',
)

/** Use `/og-image.png` (1200×630) in production when available; SVG works as interim. */
export const defaultOgImagePath = '/favicon.svg'

export { brand }

/**
 * High-intent terms (2025–2026): Gemini chat, INR SaaS billing, invoices,
 * conversational AI, enterprise chatbot, image generation.
 */
export const defaultKeywords = [
  'ai chat',
  'ai chatbot',
  'ai chat online',
  'free ai chat',
  'conversational ai',
  'ai assistant',
  'gemini ai chat',
  'jakzen ai',
  'ai chat platform',
  'chatbot platform',
  'enterprise ai chatbot',
  'ai image generator',
  'ai chat subscription',
  'ai saas india',
  'llm chat',
  'ai chat app',
  'gemini chatbot',
].join(', ')

const sharedDescription =
  'Jakzen AI — Gemini-powered AI chat online. Free trial prompts, saved conversations, INR Starter/Pro/Team plans, PDF subscription invoices, and AI images on Pro.'

const privateRobots = 'noindex, nofollow'
const publicRobots = 'index, follow'

export const routes = {
  '/': {
    title: `${brand.name} — Free AI Chatbot & Gemini Assistant Online`,
    description: sharedDescription,
    keywords: defaultKeywords,
    robots: publicRobots,
  },
  '/login': {
    title: `Log In — ${brand.name} | AI Chat Online`,
    description:
      `Sign in to ${brand.name}. Continue Gemini chats, conversation history, INR plans, and download subscription invoices.`,
    keywords:
      'ai chat login, ai chatbot account, gemini chat sign in, conversational ai, jakzen ai login',
    robots: publicRobots,
  },
  '/register': {
    title: `Create Account — Free AI Chat | ${brand.name}`,
    description:
      `Register free for ${brand.name}. Chat with Gemini AI, use free trial prompts, then upgrade to Starter, Pro, or Team with INR billing.`,
    keywords:
      'free ai chat, ai chatbot free, sign up ai assistant, gemini ai free trial, ai chat online, jakzen ai',
    robots: publicRobots,
  },
  '/plans': {
    title: `Pricing & Plans — INR AI Chat Subscription | ${brand.name}`,
    description:
      'Compare Starter (chat), Pro, and Team plans in INR. Unlimited Gemini chat and AI images on Pro/Team; PDF invoices for every subscription.',
    keywords:
      'ai chatbot pricing india, ai chat subscription inr, gemini pro plan, enterprise ai chatbot, ai assistant billing, saas invoice',
    robots: privateRobots,
  },
  '/account': {
    title: `Profile & Subscription — ${brand.name}`,
    description: `Manage your ${brand.name} profile, subscription, PDF invoices, email, and password.`,
    keywords: 'ai chat account, subscription management, download invoice pdf',
    robots: privateRobots,
  },
  '/forgot-password': {
    title: `Forgot Password — ${brand.name}`,
    description: `Reset your ${brand.name} account password securely via email.`,
    keywords: 'ai chat password reset, jakzen ai forgot password',
    robots: publicRobots,
  },
  '/reset-password': {
    title: `Set New Password — ${brand.name}`,
    description: `Choose a new password for your ${brand.name} account.`,
    keywords: 'ai chat password reset',
    robots: privateRobots,
  },
  '/admin': {
    title: `Admin — ${brand.name}`,
    description: `${brand.name} administration.`,
    robots: privateRobots,
  },
}

export function resolveSeo(pathname) {
  if (pathname.startsWith('/admin')) return routes['/admin']
  return routes[pathname] ?? routes['/']
}

export function absoluteOgImage() {
  return `${siteUrl}${defaultOgImagePath}`
}