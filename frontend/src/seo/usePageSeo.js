import { useEffect } from 'react'
import { absoluteOgImage, brand, resolveSeo, siteUrl } from './config'
import { getStructuredData } from './structuredData'

const STRUCTURED_DATA_ID = 'jakzen-structured-data'

function setMeta(attr, key, content) {
  if (content === undefined || content === null || content === '') return
  let el = document.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonical(href) {
  let el = document.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

function setStructuredData(pathname) {
  const payload = getStructuredData(pathname)
  let el = document.getElementById(STRUCTURED_DATA_ID)
  if (!payload) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('script')
    el.id = STRUCTURED_DATA_ID
    el.type = 'application/ld+json'
    document.head.appendChild(el)
  }
  el.textContent = JSON.stringify(payload)
}

/**
 * Updates document title and meta tags when routes change (SPA SEO).
 */
export function usePageSeo(pathname) {
  useEffect(() => {
    const { title, description, keywords, robots } = resolveSeo(pathname)
    const path = pathname === '/' ? '' : pathname
    const url = `${siteUrl}${path}`
    const ogImage = absoluteOgImage()

    document.title = title

    setMeta('name', 'description', description)
    setMeta('name', 'keywords', keywords)
    setMeta('name', 'robots', robots)
    setMeta('name', 'author', brand.name)

    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:site_name', brand.name)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:locale', 'en_US')
    setMeta('property', 'og:image', ogImage)
    setMeta('property', 'og:image:alt', `${brand.name} — Gemini AI chat platform`)

    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', title)
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image', ogImage)

    setCanonical(url)
    setStructuredData(pathname)
  }, [pathname])
}