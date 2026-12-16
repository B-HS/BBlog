import type { MessagePage } from '@entities/message.schema'
import type { SiteLink } from '@entities/site-link.schema'
import { formatKstIso } from '@lib/format/date'
import { createOwnerNode, createWebSiteNode, OWNER_NODE_ID, toAbsoluteUrl, WEBSITE_NODE_ID } from '@lib/seo/json-ld/site-json-ld'
import { buildLogTitle, getLogPagePath } from '@lib/seo/log-metadata'
import { LOG_DESCRIPTION, LOG_PATH, SITE_LANGUAGE } from '@lib/seo/seo.constant'

export const buildLogJsonLd = (page: MessagePage, pageNumber: number, aboutLinks: readonly SiteLink[]) => {
    const pageUrl = toAbsoluteUrl(getLogPagePath(pageNumber))

    return [
        {
            '@type': 'CollectionPage',
            '@id': `${pageUrl}#page`,
            'url': pageUrl,
            'name': buildLogTitle(pageNumber),
            'description': LOG_DESCRIPTION,
            'inLanguage': SITE_LANGUAGE,
            'isPartOf': { '@id': WEBSITE_NODE_ID },
            'author': { '@id': OWNER_NODE_ID },
            'hasPart': page.content
                .filter((message) => message.deletedAt === null)
                .map((message) => ({
                    '@type': 'SocialMediaPosting',
                    '@id': toAbsoluteUrl(`${LOG_PATH}#log-${message.id}`),
                    'url': `${pageUrl}#log-${message.id}`,
                    'author': { '@id': OWNER_NODE_ID },
                    'datePublished': formatKstIso(message.createdAt),
                    'text': message.body,
                    ...(message.images.length > 0 ? { image: message.images.map((image) => toAbsoluteUrl(image.url)) } : {}),
                })),
        },
        createWebSiteNode(),
        createOwnerNode(aboutLinks),
    ]
}
