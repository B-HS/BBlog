import type { SiteSettings } from '@entities/site-settings'
import { SITE_URL } from '@lib/constants'

type OgImageSize = { width: number; height: number }

type ArticleOgImageSource = { postId: number; updatedAt: string; publishedAt: string | null }

type ArticleOgImageAltSource = { title: string; categoryName: string | null }

const OG_VERSION_RADIX = 36
const MS_PER_SECOND = 1000
const OG_IMAGE_ALT_SEPARATOR = ' — '
const FNV_OFFSET_BASIS = 0x811c9dc5
const FNV_PRIME = 0x01000193

export type SiteOgSource = Pick<SiteSettings, 'profile' | 'githubHref'>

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

const createSiteOgVersion = ({ profile, githubHref }: SiteOgSource) => {
    const source = JSON.stringify([
        profile.name,
        profile.handle,
        profile.roleLabel,
        profile.tagline,
        profile.logBio,
        profile.startedOn,
        profile.location,
        githubHref,
    ])
    const hash = Array.from(source).reduce(
        (value, character) => Math.imul(value ^ (character.codePointAt(0) ?? 0), FNV_PRIME) >>> 0,
        FNV_OFFSET_BASIS,
    )

    return hash.toString(OG_VERSION_RADIX)
}

export const buildSiteOgUrl = (source: SiteOgSource) => `${SITE_URL}/og/site?v=${createSiteOgVersion(source)}`

export const buildArticleOgUrl = (post: ArticleOgImageSource, variant: OgImageVariant) =>
    `${SITE_URL}/og/article/${post.postId}/${variant}?v=${createArticleOgVersion(post)}`

export const buildArticleOgAlt = ({ title, categoryName }: ArticleOgImageAltSource) =>
    categoryName ? `${title}${OG_IMAGE_ALT_SEPARATOR}${categoryName}` : title
