import type { FC } from 'react'
import { ArticleFilter } from '@features/article-list/article-filter.client'
import { ArticleSearchForm } from '@features/article-list/article-search-form.client'
import { buildArticleListResetHref } from '@features/article-list/build-article-list-reset-href'
import { SiteMain } from '@lib/layout/site-main'
import { ArticleConditionBar } from '@widgets/article-list/article-condition-bar'
import { ArticleFilterRail } from '@widgets/article-list/article-filter-rail'
import { ArticleLedgerRow } from '@widgets/article-list/article-ledger-row'
import { ArticleListEmpty } from '@widgets/article-list/article-list-empty.client'
import { ArticleListFooterBar } from '@widgets/article-list/article-list-footer-bar'
import {
    ARTICLE_LIST_LEDGER_CLASS,
    ARTICLE_LIST_LEDGER_LABEL,
    ARTICLE_LIST_PAGE_BAR,
    ARTICLE_LIST_PENDING_GROUP_CLASS,
    ARTICLE_LIST_RESULT_AREA_CLASS,
} from '@widgets/article-list/article-list-page.constant'
import { ArticleStatusMenuCell } from '@widgets/article-list/article-status-menu-cell.client'
import type { loadArticleList } from '@widgets/article-list/load-article-list'
import { PageBar } from '@widgets/page-bar/page-bar'

type ArticleListViewProps = {
    list: Awaited<ReturnType<typeof loadArticleList>>
}

export const ArticleListView: FC<ArticleListViewProps> = ({ list: { query, categories, tags, result, scopeTotal, adminCounts, hasConditions } }) => (
    <SiteMain data-page='article-list' className={ARTICLE_LIST_PENDING_GROUP_CLASS}>
        <PageBar
            eyebrow={ARTICLE_LIST_PAGE_BAR.EYEBROW}
            title={ARTICLE_LIST_PAGE_BAR.TITLE}
            count={scopeTotal}
            countUnit={ARTICLE_LIST_PAGE_BAR.COUNT_UNIT}
            endSlot={<ArticleStatusMenuCell query={query} serverCounts={adminCounts} />}
        />
        {scopeTotal === 0 ? (
            <ArticleListEmpty kind='no-posts' status={query.status} isAdmin={adminCounts !== undefined} />
        ) : (
            <div data-slot='article-list-body' className='flex flex-1 flex-col lg:flex-row'>
                <ArticleFilterRail query={query} categories={categories} tags={tags} />
                <div data-slot='article-list-results' className='flex min-w-0 flex-1 flex-col'>
                    <ArticleFilter query={query} categories={categories} tags={tags} className='lg:hidden' />
                    <ArticleSearchForm key={query.keyword ?? ''} query={query} layout='bar' className='hidden lg:flex' />
                    {hasConditions ? <ArticleConditionBar query={query} categories={categories} tags={tags} total={result.pagination.total} /> : null}
                    <div data-slot='article-list-result-area' className={ARTICLE_LIST_RESULT_AREA_CLASS}>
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
