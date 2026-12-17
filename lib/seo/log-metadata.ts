import type { Metadata } from 'next'
import type { SiteOgSource } from '@lib/seo/og-image-url'
import { LOG_DESCRIPTION, LOG_PATH, SITE_OG_IMAGE_ALT } from '@lib/seo/seo.constant'
import { createAlternates, createSiteOgImage, createSocialMetadata } from '@lib/seo/site-metadata'

const LOG_TITLE = '로그'

export const getLogPagePath = (page: number) => (page > 1 ? `${LOG_PATH}/page/${page}` : LOG_PATH)

export const buildLogTitle = (page: number) => (page > 1 ? `${LOG_TITLE} - ${page}쪽` : LOG_TITLE)

export const buildLogMetadata = (page: number, ogSource: SiteOgSource): Metadata => {
    const title = buildLogTitle(page)
    const path = getLogPagePath(page)
    const description = page > 1 ? `${LOG_DESCRIPTION} ${page}쪽.` : LOG_DESCRIPTION

    return {
        title,
        description,
        alternates: createAlternates(path),
        ...createSocialMetadata({ title, description, path, image: createSiteOgImage(SITE_OG_IMAGE_ALT.LOG, ogSource) }),
    }
}
