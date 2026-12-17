import { getSiteSettings } from '@entities/site-settings'
import { createOgImageResponse } from '@features/og/create-og-image-response'
import { OgSiteCard } from '@features/og/og-site-card'
import { SITE_OG_IMAGE_SIZE } from '@lib/seo/og-image-url'

export const revalidate = 300

export const GET = async () => {
    const { profile, githubHref } = await getSiteSettings()

    return createOgImageResponse(<OgSiteCard profile={profile} githubHref={githubHref} />, SITE_OG_IMAGE_SIZE)
}
