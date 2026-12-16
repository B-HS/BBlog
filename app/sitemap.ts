import type { MetadataRoute } from 'next'

const sitemap = (): MetadataRoute.Sitemap => [{ url: process.env.SITE_URL ?? 'https://blog.gumyo.net' }]

export default sitemap
