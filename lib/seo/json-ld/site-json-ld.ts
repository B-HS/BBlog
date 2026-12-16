import { BLOG_DESCRIPTION, BLOG_NAME, BLOG_OWNER, BLOG_TAGLINE } from '@entities/owner.constant'
import { MAILTO_PROTOCOL, type SiteLink } from '@entities/site-link.schema'
import { SITE_URL } from '@lib/constants'
import ownerProfileImage from '@lib/images/profile.jpeg'
import { SITE_LANGUAGE } from '@lib/seo/seo.constant'

export type JsonLdNode = { '@type': string; '@id'?: string } & Record<string, unknown>

type BreadcrumbItem = { name: string; path: string }

export const SITE_HOME_URL = `${SITE_URL}/`

export const WEBSITE_NODE_ID = `${SITE_URL}/#website`

export const OWNER_NODE_ID = `${SITE_URL}/#owner`

export const OWNER_JOB_TITLE = 'Frontend Developer'

export const toAbsoluteUrl = (pathOrUrl: string) => new URL(pathOrUrl, SITE_HOME_URL).toString()

export const createWebSiteNode = (): JsonLdNode => ({
    '@type': 'WebSite',
    '@id': WEBSITE_NODE_ID,
    'name': BLOG_NAME,
    'alternateName': `${BLOG_OWNER.name} — ${BLOG_TAGLINE}`,
    'url': SITE_HOME_URL,
    'description': BLOG_DESCRIPTION,
    'inLanguage': SITE_LANGUAGE,
    'publisher': { '@id': OWNER_NODE_ID },
})

export const createOwnerNode = (aboutLinks: readonly SiteLink[]): JsonLdNode => ({
    '@type': 'Person',
    '@id': OWNER_NODE_ID,
    'name': BLOG_OWNER.name,
    'alternateName': BLOG_OWNER.handle,
    'url': SITE_HOME_URL,
    'image': toAbsoluteUrl(ownerProfileImage.src),
    'jobTitle': OWNER_JOB_TITLE,
    'sameAs': aboutLinks.filter((link) => !link.href.startsWith(MAILTO_PROTOCOL)).map((link) => link.href),
})

export const createBreadcrumbNode = (id: string, items: BreadcrumbItem[]): JsonLdNode => ({
    '@type': 'BreadcrumbList',
    '@id': id,
    'itemListElement': items.map((item, index) => ({
        '@type': 'ListItem',
        'position': index + 1,
        'name': item.name,
        'item': toAbsoluteUrl(item.path),
    })),
})
