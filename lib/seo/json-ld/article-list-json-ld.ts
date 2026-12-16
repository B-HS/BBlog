import type { SiteLink } from '@entities/site-link.schema'
import type { ArticleListSeoSource } from '@lib/seo/article-list-metadata'
import { buildArticleListTitle } from '@lib/seo/article-list-metadata'
import { createBreadcrumbNode, createOwnerNode, createWebSiteNode, toAbsoluteUrl, WEBSITE_NODE_ID } from '@lib/seo/json-ld/site-json-ld'
import { ARTICLE_LIST_BREADCRUMB, ARTICLE_LIST_PATH, SITE_LANGUAGE } from '@lib/seo/seo.constant'

export const buildArticleListJsonLd = (source: ArticleListSeoSource, aboutLinks: readonly SiteLink[]) => {
    const pageUrl = toAbsoluteUrl(source.canonicalPath)
    const breadcrumbId = `${pageUrl}#breadcrumb`
    const { page, limit } = source.result.pagination
    const category = source.categories.find((option) => option.id === source.query.categoryId)
    const posts = source.query.status ? [] : source.result.data

    return [
        {
            '@type': 'CollectionPage',
            '@id': `${pageUrl}#page`,
            'url': pageUrl,
            'name': buildArticleListTitle(source),
            'inLanguage': SITE_LANGUAGE,
            'isPartOf': { '@id': WEBSITE_NODE_ID },
            'breadcrumb': { '@id': breadcrumbId },
            'mainEntity': {
                '@type': 'ItemList',
                'numberOfItems': posts.length,
                'itemListElement': posts.map((post, index) => ({
                    '@type': 'ListItem',
                    'position': (page - 1) * limit + index + 1,
                    'url': toAbsoluteUrl(`${ARTICLE_LIST_PATH}/${post.postId}`),
                    'name': post.title,
                })),
            },
        },
        createBreadcrumbNode(breadcrumbId, [
            ARTICLE_LIST_BREADCRUMB.HOME,
            ARTICLE_LIST_BREADCRUMB.ARTICLE,
            ...(category ? [{ name: category.label, path: `${ARTICLE_LIST_PATH}?categoryId=${category.id}` }] : []),
        ]),
        createWebSiteNode(),
        createOwnerNode(aboutLinks),
    ]
}
