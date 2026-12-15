import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { ArticleListQuery } from '@features/article-list/article-list-query.type'
import { ArticlePaginator } from '@features/article-list/article-paginator.client'
import { CountText } from '@features/state/count-text'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

const TRACK_ALIGNED_PAGINATOR_CLASS = cn(
    'h-9',
    'max-sm:[&_li:not(:nth-child(2)):not(:nth-last-child(2))]:hidden max-sm:[&_li>*]:w-10',
    'sm:max-lg:[&_li:not(:nth-child(-n+2)):not(:nth-last-child(-n+2))]:hidden',
    'sm:[&_li:first-child>*]:w-11 sm:[&_li:nth-child(2)>*]:w-20 sm:[&_li:nth-last-child(2)>*]:w-20 sm:[&_li:last-child>*]:w-11',
)

type ArticleListFooterBarProps = {
    query: ArticleListQuery
    total: number
    totalPages: number
}

export const ArticleListFooterBar: FC<ArticleListFooterBarProps> = ({ query, total, totalPages }) => (
    <div data-slot='article-list-footer-bar' className='flex shrink-0 items-stretch border-y border-border bg-card'>
        <p className='flex h-9 min-w-0 flex-1 items-center gap-1 px-3.5 text-2xs leading-none whitespace-nowrap text-muted-foreground'>
            총 <CountText value={total} unit='편' />
        </p>
        {totalPages > 1 ? <ArticlePaginator query={query} totalPages={totalPages} className={TRACK_ALIGNED_PAGINATOR_CLASS} /> : null}
        {totalPages > 0 ? (
            <p
                data-slot='article-list-page-cell'
                className={cn(
                    'flex h-9 shrink-0 items-center justify-center border-s border-border text-2xs leading-none whitespace-nowrap text-muted-foreground',
                    SITE_TRACK.TEXT,
                )}>
                <span className='font-mono text-foreground tabular-nums'>
                    {query.page}
                    <span className='text-muted-foreground'>/</span>
                    {totalPages}
                </span>
                <span className='hidden sm:inline'>쪽</span>
            </p>
        ) : null}
    </div>
)
