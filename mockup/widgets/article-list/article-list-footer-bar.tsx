import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { ArticleListQuery } from '@features/article-list/article-list-query.type'
import { ArticlePaginator } from '@features/article-list/article-paginator.client'

const VALUE_CLASS = 'font-mono text-foreground tabular-nums'

type ArticleListFooterBarProps = {
    query: ArticleListQuery
    total: number
    totalPages: number
}

export const ArticleListFooterBar: FC<ArticleListFooterBarProps> = ({ query, total, totalPages }) => (
    <div data-slot='article-list-footer-bar' className='flex flex-col border-y border-border bg-card sm:flex-row sm:items-stretch sm:justify-between'>
        <p className='flex h-9 items-center gap-1 px-3.5 text-2xs leading-none whitespace-nowrap text-muted-foreground'>
            <span>
                총 <span className={cn(VALUE_CLASS, total === 0 && 'text-muted-foreground')}>{total}</span>편
            </span>
            <span aria-hidden='true'>·</span>
            <span>
                <span className={VALUE_CLASS}>
                    {query.page} / {totalPages}
                </span>{' '}
                쪽
            </span>
        </p>
        {totalPages > 1 ? (
            <div className='flex h-9 justify-end border-t border-border sm:border-t-0'>
                <ArticlePaginator query={query} totalPages={totalPages} />
            </div>
        ) : null}
    </div>
)
