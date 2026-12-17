import type { Metadata, Viewport } from 'next'
import { BLOG_DESCRIPTION, BLOG_NAME } from '@entities/owner.constant'
import type { SiteSettings } from '@entities/site-settings'
import { SITE_URL } from '@lib/constants'
import { buildSiteOgUrl, SITE_OG_IMAGE_SIZE, type SiteOgSource } from '@lib/seo/og-image-url'
import { RSS_FEED_PATH, SITE_LOCALE, SITE_THEME_COLOR } from '@lib/seo/seo.constant'

type SocialImage = { url: string; width: number; height: number; alt: string }

type SocialArticle = {
    publishedTime: string
    modifiedTime: string
    authors: string[]
    section?: string
    tags: string[]
}

type SocialMetadataSource = {
    title: string
    description: string
    path: string
    image: SocialImage
    article?: SocialArticle
}

const readOptionalEnv = (key: string) => {
    const value = process.env[key]?.trim()

    return value ? value : undefined
}

const createVerification = () => {
    const naver = readOptionalEnv('NAVER_SITE_VERIFICATION')
    const bing = readOptionalEnv('BING_SITE_VERIFICATION')
    const other = { ...(naver ? { 'naver-site-verification': naver } : {}), ...(bing ? { 'msvalidate.01': bing } : {}) }

    return { google: readOptionalEnv('GOOGLE_SITE_VERIFICATION'), other }
}

export const createSiteOgImage = (alt: string, source: SiteOgSource) => ({ url: buildSiteOgUrl(source), ...SITE_OG_IMAGE_SIZE, alt })

export const createAlternates = (path: string, types: Record<string, string> = {}) => ({
    canonical: path,
    types: { 'application/rss+xml': RSS_FEED_PATH, ...types },
})

export const createSocialMetadata = ({ title, description, path, image, article }: SocialMetadataSource) => ({
    openGraph: {
        siteName: BLOG_NAME,
        locale: SITE_LOCALE,
        url: path,
        title,
        description,
        images: [image],
        ...(article ? { type: 'article' as const, ...article } : { type: 'website' as const }),
    },
    twitter: { card: 'summary_large_image' as const, title, description, images: [image] },
})

export const buildRootMetadata = (siteSettings: SiteSettings) =>
    ({
        metadataBase: new URL(SITE_URL),
        title: { default: BLOG_NAME, template: `%s | ${BLOG_NAME}` },
        description: BLOG_DESCRIPTION,
        applicationName: BLOG_NAME,
        authors: [{ name: siteSettings.profile.name, url: `${SITE_URL}/` }],
        creator: siteSettings.profile.name,
        publisher: siteSettings.profile.name,
        alternates: { types: { 'application/rss+xml': RSS_FEED_PATH } },
        robots: {
            index: true,
            follow: true,
            googleBot: { 'index': true, 'follow': true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
        },
        verification: createVerification(),
        openGraph: {
            type: 'website',
            locale: SITE_LOCALE,
            siteName: BLOG_NAME,
            title: BLOG_NAME,
            description: BLOG_DESCRIPTION,
            images: [createSiteOgImage(BLOG_NAME, siteSettings)],
        },
        twitter: {
            card: 'summary_large_image',
            title: BLOG_NAME,
            description: BLOG_DESCRIPTION,
            images: [createSiteOgImage(BLOG_NAME, siteSettings)],
        },
    }) satisfies Metadata

export const ROOT_VIEWPORT = {
    themeColor: [
        { media: '(prefers-color-scheme: light)', color: SITE_THEME_COLOR.LIGHT },
        { media: '(prefers-color-scheme: dark)', color: SITE_THEME_COLOR.DARK },
    ],
} satisfies Viewport

export const NOINDEX_FOLLOW_ROBOTS = { index: false, follow: true } as const
