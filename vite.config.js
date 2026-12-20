import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { site } from './src/site.config.js'

/**
 * Writes the <head> from site.config.js so SEO, Open Graph, JSON-LD and the
 * Meta Pixel ID are edited in one place. index.html holds __TOKENS__.
 */
function headFromConfig() {
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')

  const url = site.seo.url.endsWith('/') ? site.seo.url : site.seo.url + '/'
  const ogImage = /^https?:/.test(site.seo.ogImage) ? site.seo.ogImage : url + site.seo.ogImage

  // Structured data so Google can show the hall as a wedding venue.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': ['EventVenue', 'LocalBusiness'],
    name: site.hall.name.en,
    alternateName: site.hall.name.ta,
    description: site.seo.description,
    url,
    image: ogImage,
    telephone: site.contact.phoneTel,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.lines.en[0],
      addressLocality: `${site.hall.town.en}, ${site.hall.city.en}`,
      addressRegion: site.hall.state.en,
      postalCode: site.address.postalCode,
      addressCountry: 'IN',
    },
    geo: { '@type': 'GeoCoordinates', latitude: site.address.lat, longitude: site.address.lng },
    hasMap: site.address.mapsUrl,
    ...(site.rating
      ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: site.rating.value, reviewCount: site.rating.count } }
      : {}),
  }

  const tokens = {
    __SEO_TITLE__: esc(site.seo.title),
    __SEO_DESCRIPTION__: esc(site.seo.description),
    __SEO_KEYWORDS__: esc(site.seo.keywords),
    __SEO_URL__: esc(url),
    __OG_TITLE__: esc(site.seo.ogTitle),
    __OG_DESCRIPTION__: esc(site.seo.ogDescription),
    __OG_IMAGE__: esc(ogImage),
    __META_PIXEL_ID__: esc(site.meta.pixelId),
    __JSON_LD__: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
    __HALL_NAME__: esc(site.hall.name.en),
    __HALL_ADDRESS__: esc(site.address.lines.en.join(', ')),
    __HALL_PHONE__: esc(site.contact.phoneDisplay),
    __HALL_KICKER__: esc(site.copy.arrival.kicker.en),
  }

  return {
    name: 'head-from-config',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return Object.entries(tokens).reduce((h, [k, v]) => h.split(k).join(v), html)
      },
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (Boolean(key) !== Boolean(env.VITE_SUPABASE_URL)) {
    throw new Error('Set both VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY or leave both empty.')
  }
  if (key && !key.startsWith('sb_publishable_')) {
    throw new Error('Use a Supabase publishable key (sb_publishable_…) in VITE_SUPABASE_PUBLISHABLE_KEY.')
  }
  return {
    base: './',
    plugins: [react(), headFromConfig()],
    build: {
      rolldownOptions: {
        input: {
          main: fileURLToPath(new URL('./index.html', import.meta.url)),
          admin: fileURLToPath(new URL('./admin/index.html', import.meta.url)),
        },
      },
      target: 'es2020',
      chunkSizeWarningLimit: 1800,
      assetsInlineLimit: 2048,
    },
  }
})
