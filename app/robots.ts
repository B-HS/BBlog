import type { MetadataRoute } from 'next'
import { toAbsoluteUrl } from '@lib/seo/json-ld/site-json-ld'

const robots = (): MetadataRoute.Robots => ({
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: toAbsoluteUrl('/sitemap.xml'),
})

export default robots
