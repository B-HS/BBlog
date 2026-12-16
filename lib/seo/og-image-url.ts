import { SITE_URL } from '@lib/constants'
import { SITE_OG_VERSION } from '@lib/seo/seo.constant'

type OgImageSize = { width: number; height: number }

type ArticleOgImageSource = { postId: number; updatedAt: string; publishedAt: string | null }

type ArticleOgImageAltSource = { title: string; categoryName: string | null }

const OG_VERSION_RADIX = 36
const MS_PER_SECOND = 1000
const OG_IMAGE_ALT_SEPARATOR = ' — '

export const OG_IMAGE_VARIANTS = ['card', 'wide', 'standard', 'square'] as const

export type OgImageVariant = (typeof OG_IMAGE_VARIANTS)[number]

export const OG_IMAGE_SIZE = {
    card: { width: 1200, height: 630 },
    wide: { width: 1200, height: 675 },
    standard: { width: 1200, height: 900 },
    square: { width: 1200, height: 1200 },
} as const satisfies Record<OgImageVariant, OgImageSize>

export const SITE_OG_IMAGE_SIZE = OG_IMAGE_SIZE.card

const createArticleOgVersion = ({ updatedAt, publishedAt }: ArticleOgImageSource) => {
    const changedAt = Math.max(Date.parse(updatedAt), Date.parse(publishedAt ?? updatedAt))

    return Math.floor(changedAt / MS_PER_SECOND).toString(OG_VERSION_RADIX)
}

export const buildSiteOgUrl = () => `${SITE_URL}/og/site?v=${SITE_OG_VERSION}`

export const buildArticleOgUrl = (post: ArticleOgImageSource, variant: OgImageVariant) =>
    `${SITE_URL}/og/article/${post.postId}/${variant}?v=${createArticleOgVersion(post)}`

export const buildArticleOgAlt = ({ title, categoryName }: ArticleOgImageAltSource) =>
    categoryName ? `${title}${OG_IMAGE_ALT_SEPARATOR}${categoryName}` : title
