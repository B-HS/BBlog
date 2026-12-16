import type { Metadata } from 'next'
import { BLOG_DESCRIPTION, BLOG_NAME } from '@entities/owner.constant'
import { SITE_OG_IMAGE_ALT } from '@lib/seo/seo.constant'
import { createAlternates, createSiteOgImage, createSocialMetadata } from '@lib/seo/site-metadata'

const HOME_PATH = '/'

export const HOME_METADATA = {
    description: BLOG_DESCRIPTION,
    alternates: createAlternates(HOME_PATH),
    ...createSocialMetadata({ title: BLOG_NAME, description: BLOG_DESCRIPTION, path: HOME_PATH, image: createSiteOgImage(SITE_OG_IMAGE_ALT.HOME) }),
} satisfies Metadata
