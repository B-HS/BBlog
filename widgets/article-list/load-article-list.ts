import { getCategoryList } from '@entities/category'
import { getPostList } from '@entities/post'
import { getAdminPostCounts, getAdminPostList } from '@entities/post-admin'
import { getTagList } from '@entities/tag'
import { ARTICLE_STATUS_TO_API } from '@features/article-list/article-list.constant'
import type { ArticleFilterOption } from '@features/article-list/article-list-query.type'
import { parseArticleListQuery } from '@features/article-list/parse-article-list-query'
import { toArticleStatusCounts } from '@features/article-list/to-article-status-counts'
import { toPostListQuery } from '@features/article-list/to-post-list-query'
import { getServerSession } from '@lib/auth/session'

const ADMIN_ROLE = 'admin'
const COUNT_ONLY_LIMIT = 1

type RawSearchParams = Record<string, string | string[] | undefined>

const byPostCountThenId = (a: ArticleFilterOption, b: ArticleFilterOption) => b.count - a.count || a.id - b.id

const countPublicPosts = async () => (await getPostList({ limit: COUNT_ONLY_LIMIT })).pagination.total

export const loadArticleList = async (searchParams: RawSearchParams) => {
    const [categoryList, tagList] = await Promise.all([getCategoryList(), getTagList()])
    const categories = categoryList
        .filter((category) => category.postCount > 0)
        .map((category) => ({ id: category.categoryId, label: category.category, count: category.postCount }))
        .toSorted(byPostCountThenId)
    const tags = tagList
        .filter((tag) => tag.postCount > 0)
        .map((tag) => ({ id: tag.tagId, label: tag.tag, count: tag.postCount }))
        .toSorted(byPostCountThenId)
    const requestedQuery = parseArticleListQuery(searchParams, {
        categoryIds: categories.map((category) => category.id),
        tagIds: tags.map((tag) => tag.id),
    })
    const session = requestedQuery.status ? await getServerSession() : null
    const adminStatus = session?.user.role === ADMIN_ROLE ? requestedQuery.status : undefined
    const parsedQuery = { ...requestedQuery, status: adminStatus }
    const hasConditions =
        parsedQuery.categoryId !== undefined || parsedQuery.tagIds.length > 0 || parsedQuery.keyword !== undefined || parsedQuery.isNoticeOnly

    const fetchPage = (page: number) => {
        const listQuery = toPostListQuery({ ...parsedQuery, page })

        return adminStatus ? getAdminPostList({ ...listQuery, status: ARTICLE_STATUS_TO_API[adminStatus] }) : getPostList(listQuery)
    }

    const [firstResult, adminCounts, publicTotal] = await Promise.all([
        fetchPage(parsedQuery.page),
        adminStatus ? getAdminPostCounts() : undefined,
        !adminStatus && hasConditions ? countPublicPosts() : undefined,
    ])
    const { totalPages } = firstResult.pagination
    const isPageOutOfRange = totalPages > 0 && parsedQuery.page > totalPages
    const query = isPageOutOfRange ? { ...parsedQuery, page: totalPages } : parsedQuery
    const result = isPageOutOfRange ? await fetchPage(totalPages) : firstResult
    const scopeTotal = adminCounts && adminStatus ? toArticleStatusCounts(adminCounts)[adminStatus] : (publicTotal ?? firstResult.pagination.total)

    return { query, categories, tags, result, scopeTotal, adminCounts, hasConditions }
}
