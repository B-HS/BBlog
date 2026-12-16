import type { MetadataRoute } from 'next'
import { getCategoryList } from '@entities/category'
import { getMessagePage } from '@entities/message'
import { getPostFeed } from '@entities/post'
import { toAbsoluteUrl } from '@lib/seo/json-ld/site-json-ld'
import { getArticleModifiedAt, getArticlePath } from '@lib/seo/article-metadata'
import { getLogPagePath } from '@lib/seo/log-metadata'
import { ARTICLE_LIST_PATH, LOG_PATH, PUBLIC_POST_FEED_LIMIT } from '@lib/seo/seo.constant'

export const revalidate = 300

const FIRST_LOG_PAGE = 1
const SECOND_LOG_PAGE = 2

const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
    const [posts, categories, logPage] = await Promise.all([getPostFeed(PUBLIC_POST_FEED_LIMIT), getCategoryList(), getMessagePage(FIRST_LOG_PAGE)])
    const latestModifiedAt = posts
        .map((post) => getArticleModifiedAt({ ...post, createdAt: post.publishedAt }))
        .toSorted()
        .at(-1)
    const logPageNumbers = Array.from({ length: Math.max(logPage.totalPages - 1, 0) }, (_, index) => index + SECOND_LOG_PAGE)

    return [
        { url: toAbsoluteUrl('/'), lastModified: latestModifiedAt },
        { url: toAbsoluteUrl(ARTICLE_LIST_PATH), lastModified: latestModifiedAt },
        { url: toAbsoluteUrl(LOG_PATH), lastModified: logPage.content[0]?.createdAt },
        ...logPageNumbers.map((page) => ({ url: toAbsoluteUrl(getLogPagePath(page)) })),
        ...categories
            .filter((category) => category.postCount > 0)
            .map((category) => ({ url: toAbsoluteUrl(`${ARTICLE_LIST_PATH}?categoryId=${category.categoryId}`) })),
        ...posts.map((post) => ({
            url: toAbsoluteUrl(getArticlePath(post.postId)),
            lastModified: getArticleModifiedAt({ ...post, createdAt: post.publishedAt }),
        })),
    ]
}

export default sitemap
