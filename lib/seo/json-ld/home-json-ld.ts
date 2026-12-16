import { BLOG_DESCRIPTION, BLOG_NAME } from '@entities/owner.constant'
import type { PostListItem } from '@entities/post.schema'
import type { SiteLink } from '@entities/site-link.schema'
import { formatKstIso } from '@lib/format/date'
import { getArticlePath, getArticlePublishedAt } from '@lib/seo/article-metadata'
import { createOwnerNode, createWebSiteNode, OWNER_NODE_ID, SITE_HOME_URL, toAbsoluteUrl, WEBSITE_NODE_ID } from '@lib/seo/json-ld/site-json-ld'
import { HOME_JSON_LD_POST_LIMIT, SITE_LANGUAGE } from '@lib/seo/seo.constant'

export const buildHomeJsonLd = (recentPosts: PostListItem[], aboutLinks: readonly SiteLink[]) => [
    createWebSiteNode(),
    createOwnerNode(aboutLinks),
    {
        '@type': 'Blog',
        '@id': `${SITE_HOME_URL}#blog`,
        'url': SITE_HOME_URL,
        'name': BLOG_NAME,
        'description': BLOG_DESCRIPTION,
        'inLanguage': SITE_LANGUAGE,
        'isPartOf': { '@id': WEBSITE_NODE_ID },
        'author': { '@id': OWNER_NODE_ID },
        'publisher': { '@id': OWNER_NODE_ID },
        'blogPost': recentPosts.slice(0, HOME_JSON_LD_POST_LIMIT).map((post) => {
            const url = toAbsoluteUrl(getArticlePath(post.postId))

            return {
                '@type': 'BlogPosting',
                '@id': `${url}#post`,
                'headline': post.title,
                url,
                'datePublished': formatKstIso(getArticlePublishedAt(post)),
            }
        }),
    },
]
