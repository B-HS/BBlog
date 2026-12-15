import type { FC } from 'react'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { cn } from '@sharpening/shadcn/lib/cn'
import { PAGE_SIZE } from '@lib/constants'
import { ARTICLE_LIST_MATRIX_LABEL, ARTICLE_LIST_PAGE_BAR } from '@widgets/article-list/article-list-page.constant'
import { SitePageFrame } from '@widgets/article-list/site-page-frame'
import { PageBar } from '@widgets/page-bar/page-bar'
import { POST_CARD_MATRIX_COLUMNS } from '@widgets/post-card/post-card-matrix-columns.constant'
import { PostCardMatrix } from '@widgets/post-card/post-card-matrix'
import { PostCardSkeleton } from '@widgets/post-card/post-card-skeleton'

const CATEGORY_CELL_WIDTHS = ['w-6', 'w-14', 'w-12', 'w-24', 'w-10', 'w-16', 'w-14', 'w-8'] as const
const PAGINATION_CELL_COUNT = 8

export const ArticleListSkeleton: FC = () => (
    <SitePageFrame>
        <PageBar eyebrow={ARTICLE_LIST_PAGE_BAR.EYEBROW} title={ARTICLE_LIST_PAGE_BAR.TITLE} />
        <div
            aria-hidden='true'
            data-slot='article-filter-skeleton'
            className='flex flex-col border-b border-border bg-card lg:h-sub-bar lg:flex-row lg:items-stretch'>
            <div className='flex h-9 min-w-0 flex-1 items-stretch overflow-hidden lg:h-full'>
                {CATEGORY_CELL_WIDTHS.map((width, index) => (
                    <div key={index} className='flex shrink-0 items-center gap-1.5 border-e border-border px-3'>
                        <Skeleton className={cn('h-3', width)} />
                        {index > 0 ? <Skeleton className='h-2 w-2.5' /> : null}
                    </div>
                ))}
            </div>
            <div className='flex items-center gap-2 border-t border-border p-2 lg:border-t-0 lg:border-s lg:px-1 lg:py-0'>
                <Skeleton className='h-8 w-28 shrink-0' />
                <Skeleton className='h-8 min-w-0 flex-1 lg:w-56 lg:flex-initial' />
                <Skeleton className='h-8 w-11 shrink-0' />
            </div>
        </div>
        <PostCardMatrix columns={POST_CARD_MATRIX_COLUMNS.LIST} label={`${ARTICLE_LIST_MATRIX_LABEL} 불러오는 중`} isBusy>
            {Array.from({ length: PAGE_SIZE }, (_, index) => (
                <PostCardSkeleton key={index} />
            ))}
        </PostCardMatrix>
        <div aria-hidden='true' className='flex flex-col border-y border-border bg-card sm:flex-row sm:items-stretch sm:justify-between'>
            <div className='flex h-9 items-center px-3.5'>
                <Skeleton className='h-2.5 w-32' />
            </div>
            <div className='flex h-9 justify-end border-t border-border sm:border-t-0'>
                {Array.from({ length: PAGINATION_CELL_COUNT }, (_, index) => (
                    <div key={index} className='flex min-w-9 items-center justify-center border-s border-border px-3'>
                        <Skeleton className='h-2.5 w-2.5' />
                    </div>
                ))}
            </div>
        </div>
    </SitePageFrame>
)
