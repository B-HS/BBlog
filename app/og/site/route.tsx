import { createOgImageResponse } from '@features/og/create-og-image-response'
import { OgSiteCard } from '@features/og/og-site-card'
import { SITE_OG_IMAGE_SIZE } from '@lib/seo/og-image-url'

export const dynamic = 'force-static'

export const GET = () => createOgImageResponse(<OgSiteCard />, SITE_OG_IMAGE_SIZE)
