import type { Metadata } from 'next'
import type { Paginated } from '@lib/api/api-response.schema'
import { BLOG_NAME } from '@entities/owner.constant'
import type { PostListItem } from '@entities/post.schema'
import type { SiteOgSource } from '@lib/seo/og-image-url'
import { SITE_OG_IMAGE_ALT } from '@lib/seo/seo.constant'
import { createAlternates, createSiteOgImage, createSocialMetadata, NOINDEX_FOLLOW_ROBOTS } from '@lib/seo/site-metadata'

type ArticleListFilterOption = { id: number; label: string }

export type ArticleListSeoSource = {
    query: { categoryId?: number; tagIds: number[]; keyword?: string; isNoticeOnly: boolean; status?: string; page: number }
    categories: ArticleListFilterOption[]
    tags: ArticleListFilterOption[]
    result: Paginated<PostListItem>
    canonicalPath: string
}

const ARTICLE_LIST_BASE_TITLE = '글'
const ARTICLE_LIST_NOTICE_TITLE = '공지'

const findLabel = (options: ArticleListFilterOption[], id: number | undefined) => options.find((option) => option.id === id)?.label

const formatTagLabels = ({ query, tags }: ArticleListSeoSource) =>
    query.tagIds.flatMap((tagId) => {
        const label = findLabel(tags, tagId)

        return label ? [`#${label}`] : []
    })

const buildBaseTitle = (source: ArticleListSeoSource) => {
    const { query, categories } = source
    const tagLabels = formatTagLabels(source)
    const categoryName = findLabel(categories, query.categoryId)

    if (query.keyword) return `"${query.keyword}" 검색`
    if (tagLabels.length > 0) return `${tagLabels.join(' ')} ${ARTICLE_LIST_BASE_TITLE}`
    if (query.isNoticeOnly) return ARTICLE_LIST_NOTICE_TITLE
    if (categoryName) return `${categoryName} ${ARTICLE_LIST_BASE_TITLE}`

    return ARTICLE_LIST_BASE_TITLE
}

const buildBaseDescription = (source: ArticleListSeoSource) => {
    const { query, categories, result } = source
    const total = result.pagination.total
    const tagLabels = formatTagLabels(source)
    const categoryName = findLabel(categories, query.categoryId)

    if (query.keyword) return `"${query.keyword}" 검색 결과 글 ${total}편입니다.`
    if (tagLabels.length > 0) return `${tagLabels.join(' ')} 태그가 붙은 글 ${total}편입니다.`
    if (query.isNoticeOnly) return `${BLOG_NAME} 공지 ${total}편입니다.`
    if (categoryName) return `${categoryName} 카테고리의 글 ${total}편을 최신순으로 모았습니다.`

    return `${BLOG_NAME} 의 글 ${total}편을 최신순으로 모았습니다.`
}

export const isArticleListIndexable = ({ query }: Pick<ArticleListSeoSource, 'query'>) =>
    !query.keyword && query.tagIds.length === 0 && !query.isNoticeOnly && !query.status

export const buildArticleListTitle = (source: ArticleListSeoSource) => {
    const title = buildBaseTitle(source)

    return source.query.page > 1 ? `${title} - ${source.query.page}쪽` : title
}

export const buildArticleListMetadata = (source: ArticleListSeoSource, ogSource: SiteOgSource): Metadata => {
    const title = buildArticleListTitle(source)
    const { page } = source.query
    const { totalPages } = source.result.pagination
    const baseDescription = buildBaseDescription(source)
    const description = page > 1 ? `${baseDescription} ${page}/${totalPages}쪽.` : baseDescription

    return {
        title,
        description,
        alternates: createAlternates(source.canonicalPath),
        ...(isArticleListIndexable(source) ? {} : { robots: NOINDEX_FOLLOW_ROBOTS }),
        ...createSocialMetadata({
            title,
            description,
            path: source.canonicalPath,
            image: createSiteOgImage(SITE_OG_IMAGE_ALT.ARTICLE_LIST, ogSource),
        }),
    }
}
