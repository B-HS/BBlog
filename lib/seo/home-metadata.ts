import type { Metadata } from 'next'
import { BLOG_DESCRIPTION, BLOG_NAME } from '@entities/owner.constant'
import type { SiteOgSource } from '@lib/seo/og-image-url'
import { SITE_OG_IMAGE_ALT } from '@lib/seo/seo.constant'
import { createAlternates, createSiteOgImage, createSocialMetadata } from '@lib/seo/site-metadata'

const HOME_PATH = '/'

export const buildHomeMetadata = (ogSource: SiteOgSource) =>
    ({
        description: BLOG_DESCRIPTION,
        alternates: createAlternates(HOME_PATH),
        ...createSocialMetadata({
            title: BLOG_NAME,
            description: BLOG_DESCRIPTION,
            path: HOME_PATH,
            image: createSiteOgImage(SITE_OG_IMAGE_ALT.HOME, ogSource),
        }),
    }) satisfies Metadata
