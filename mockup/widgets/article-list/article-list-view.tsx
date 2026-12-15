import type { FC } from 'react'
import { getCategoryList } from '@entities/category.mock'
import { getAdminPostCounts } from '@entities/home.mock'
import { getPostList } from '@entities/post.mock'
import { getTagList } from '@entities/tag.mock'
import { ARTICLE_STATUS_FILTER } from '@features/article-list/article-list.constant'
import { ArticleFilter } from '@features/article-list/article-filter.client'
import { ArticleSearchForm } from '@features/article-list/article-search-form.client'
import { ArticleStatusMenu } from '@features/article-list/article-status-menu.client'
import { buildArticleListResetHref } from '@features/article-list/build-article-list-reset-href'
import { parseArticleListQuery } from '@features/article-list/parse-article-list-query'
import { toPostListRequest } from '@features/article-list/to-post-list-request'
import { SiteMain } from '@lib/layout/site-main'
import { ArticleConditionBar } from '@widgets/article-list/article-condition-bar'
import { ArticleFilterRail } from '@widgets/article-list/article-filter-rail'
import { ArticleLedgerRow } from '@widgets/article-list/article-ledger-row'
import { ArticleListEmpty } from '@widgets/article-list/article-list-empty'
import { ArticleListFooterBar } from '@widgets/article-list/article-list-footer-bar'
import { ARTICLE_LIST_LEDGER_CLASS, ARTICLE_LIST_LEDGER_LABEL, ARTICLE_LIST_PAGE_BAR } from '@widgets/article-list/article-list-page.constant'
import { PageBar } from '@widgets/page-bar/page-bar'

const COUNT_ONLY_LIMIT = 1
const COUNT_ONLY_REQUEST = { limit: COUNT_ONLY_LIMIT, view: 'summary' } as const

type ArticleListViewProps = {
    searchParams: Record<string, string | string[] | undefined>
    isAdmin: boolean
}

const byPostCountThenId = (a: { count: number; id: number }, b: { count: number; id: number }) => b.count - a.count || a.id - b.id

const getStatusCounts = async () => {
    const [all, published, adminCounts] = await Promise.all([
        getPostList(COUNT_ONLY_REQUEST),
        getPostList({ ...COUNT_ONLY_REQUEST, ...ARTICLE_STATUS_FILTER.public }),
        getAdminPostCounts(),
    ])

    return { all: all.pagination.total, public: published.pagination.total, draft: adminCounts.draftCount, hidden: adminCounts.hiddenCount }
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
        getPostList({ ...COUNT_ONLY_REQUEST, ...(parsedQuery.status ? ARTICLE_STATUS_FILTER[parsedQuery.status] : {}) }),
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
        <SiteMain data-page='article-list'>
            <PageBar
                eyebrow={ARTICLE_LIST_PAGE_BAR.EYEBROW}
                title={ARTICLE_LIST_PAGE_BAR.TITLE}
                count={scope.pagination.total}
                countUnit={ARTICLE_LIST_PAGE_BAR.COUNT_UNIT}
                endActions={statusCounts ? [<ArticleStatusMenu key='status' query={query} counts={statusCounts} />] : undefined}
            />
            {isScopeEmpty ? (
                <ArticleListEmpty kind='no-posts' status={query.status} canWrite={isAdmin} />
            ) : (
                <div data-slot='article-list-body' className='flex flex-1 flex-col lg:flex-row'>
                    <ArticleFilterRail query={query} categories={categories} tags={tags} />
                    <div data-slot='article-list-results' className='flex min-w-0 flex-1 flex-col'>
                        <ArticleFilter query={query} categories={categories} tags={tags} className='lg:hidden' />
                        <ArticleSearchForm key={query.keyword ?? ''} query={query} layout='bar' className='hidden lg:flex' />
                        {hasConditions ? (
                            <ArticleConditionBar query={query} categories={categories} tags={tags} total={result.pagination.total} />
                        ) : null}
                        <div data-slot='article-list-result-area' className='flex flex-1 flex-col bg-background'>
                            {result.data.length > 0 ? (
                                <ul aria-label={`${ARTICLE_LIST_LEDGER_LABEL} ${query.page}쪽`} className={ARTICLE_LIST_LEDGER_CLASS}>
                                    {result.data.map((post) => (
                                        <ArticleLedgerRow key={post.postId} post={post} />
                                    ))}
                                </ul>
                            ) : (
                                <ArticleListEmpty kind='no-match' resetHref={buildArticleListResetHref(query.status)} />
                            )}
                        </div>
                        <ArticleListFooterBar query={query} total={result.pagination.total} totalPages={result.pagination.totalPages} />
                    </div>
                </div>
            )}
        </SiteMain>
    )
}
