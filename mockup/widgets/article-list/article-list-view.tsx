import type { FC } from 'react'
import { getCategoryList } from '@entities/category.mock'
import { getAdminPostCounts } from '@entities/home.mock'
import { getPostList } from '@entities/post.mock'
import { getTagList } from '@entities/tag.mock'
import { ARTICLE_STATUS_FILTER } from '@features/article-list/article-list.constant'
import { ArticleFilter } from '@features/article-list/article-filter.client'
import { ArticleStatusToggle } from '@features/article-list/article-status-toggle.client'
import { buildArticleListResetHref } from '@features/article-list/build-article-list-reset-href'
import { parseArticleListQuery } from '@features/article-list/parse-article-list-query'
import { toPostListRequest } from '@features/article-list/to-post-list-request'
import { ArticleConditionBar } from '@widgets/article-list/article-condition-bar'
import { ArticleListEmpty } from '@widgets/article-list/article-list-empty'
import { ArticleListFooterBar } from '@widgets/article-list/article-list-footer-bar'
import { ARTICLE_LIST_MATRIX_LABEL, ARTICLE_LIST_PAGE_BAR } from '@widgets/article-list/article-list-page.constant'
import { SitePageFrame } from '@widgets/article-list/site-page-frame'
import { PageBar } from '@widgets/page-bar/page-bar'
import { PostCard } from '@widgets/post-card/post-card'
import { POST_CARD_MATRIX_COLUMNS } from '@widgets/post-card/post-card-matrix-columns.constant'
import { PostCardMatrix } from '@widgets/post-card/post-card-matrix'

const COUNT_ONLY_LIMIT = 1

type ArticleListViewProps = {
    searchParams: Record<string, string | string[] | undefined>
    isAdmin: boolean
}

const byPostCountThenId = (a: { count: number; id: number }, b: { count: number; id: number }) => b.count - a.count || a.id - b.id

const getStatusCounts = async () => {
    const [published, adminCounts] = await Promise.all([
        getPostList({ limit: COUNT_ONLY_LIMIT, ...ARTICLE_STATUS_FILTER.public, view: 'summary' }),
        getAdminPostCounts(),
    ])

    return { public: published.pagination.total, draft: adminCounts.draftCount, hidden: adminCounts.hiddenCount }
}

export const ArticleListView: FC<ArticleListViewProps> = async ({ searchParams, isAdmin }) => {
    const [categoryList, tagList] = await Promise.all([getCategoryList(), getTagList()])
    const categories = categoryList
        .filter((category) => category.postCount > 0)
        .map((category) => ({ id: category.categoryId, label: category.category, count: category.postCount }))
        .toSorted(byPostCountThenId)
    const tags = tagList
        .filter((tag) => tag.postCount > 0)
        .map((tag) => ({ id: tag.tagId, label: tag.tag, count: tag.postCount }))
        .toSorted(byPostCountThenId)
    const parsedQuery = parseArticleListQuery(searchParams, {
        isAdmin,
        categoryIds: categories.map((category) => category.id),
        tagIds: tags.map((tag) => tag.id),
    })

    const [scope, firstResult, statusCounts] = await Promise.all([
        getPostList({ limit: COUNT_ONLY_LIMIT, view: 'summary', ...(parsedQuery.status ? ARTICLE_STATUS_FILTER[parsedQuery.status] : {}) }),
        getPostList(toPostListRequest(parsedQuery)),
        isAdmin ? getStatusCounts() : undefined,
    ])
    const { totalPages } = firstResult.pagination
    const isPageOutOfRange = totalPages > 0 && parsedQuery.page > totalPages
    const query = isPageOutOfRange ? { ...parsedQuery, page: totalPages } : parsedQuery
    const result = isPageOutOfRange ? await getPostList(toPostListRequest(query)) : firstResult
    const isScopeEmpty = scope.pagination.total === 0
    const hasConditions = query.categoryId !== undefined || query.tagIds.length > 0 || query.keyword !== undefined || query.isNoticeOnly

    return (
        <SitePageFrame>
            <PageBar
                eyebrow={ARTICLE_LIST_PAGE_BAR.EYEBROW}
                title={ARTICLE_LIST_PAGE_BAR.TITLE}
                count={scope.pagination.total}
                countUnit={ARTICLE_LIST_PAGE_BAR.COUNT_UNIT}
                actions={statusCounts ? <ArticleStatusToggle query={query} counts={statusCounts} /> : undefined}
            />
            {isScopeEmpty ? (
                <ArticleListEmpty kind='no-posts' status={query.status} canWrite={isAdmin} />
            ) : (
                <>
                    <ArticleFilter query={query} categories={categories} tags={tags} />
                    {hasConditions ? <ArticleConditionBar query={query} categories={categories} tags={tags} total={result.pagination.total} /> : null}
                    {result.data.length > 0 ? (
                        <>
                            <PostCardMatrix columns={POST_CARD_MATRIX_COLUMNS.LIST} label={`${ARTICLE_LIST_MATRIX_LABEL} ${query.page}쪽`}>
                                {result.data.map((post) => (
                                    <PostCard key={post.postId} post={post} titleTag='h2' />
                                ))}
                            </PostCardMatrix>
                            <ArticleListFooterBar query={query} total={result.pagination.total} totalPages={result.pagination.totalPages} />
                        </>
                    ) : (
                        <ArticleListEmpty kind='no-match' resetHref={buildArticleListResetHref(query.status)} />
                    )}
                </>
            )}
        </SitePageFrame>
    )
}
