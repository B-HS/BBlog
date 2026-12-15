import type { FC } from 'react'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { cn } from '@sharpening/shadcn/lib/cn'
import { ARTICLE_LIST_PAGE_SIZE } from '@features/article-list/article-list.constant'
import { SiteMain } from '@lib/layout/site-main'
import { SITE_TRACK } from '@lib/layout/site-track.constant'
import { LEDGER_CELL_CLASS, LEDGER_ROW_GRID_CLASS } from '@widgets/article-list/article-ledger.constant'
import { ARTICLE_LIST_LEDGER_CLASS, ARTICLE_LIST_LEDGER_LABEL, ARTICLE_LIST_PAGE_BAR } from '@widgets/article-list/article-list-page.constant'
import { PageBar } from '@widgets/page-bar/page-bar'
import { SectionBar } from '@widgets/section-bar/section-bar'

const CATEGORY_CHIP_WIDTHS = ['w-6', 'w-14', 'w-12', 'w-24', 'w-10', 'w-16', 'w-14', 'w-8'] as const
const CATEGORY_ROW_WIDTHS = ['w-6', 'w-12', 'w-14', 'w-28', 'w-10', 'w-16', 'w-20', 'w-8'] as const
const TAG_CHIP_WIDTHS = [
    'w-12',
    'w-24',
    'w-14',
    'w-16',
    'w-20',
    'w-18',
    'w-20',
    'w-22',
    'w-12',
    'w-24',
    'w-20',
    'w-12',
    'w-10',
    'w-16',
    'w-14',
    'w-18',
    'w-16',
    'w-18',
    'w-12',
    'w-24',
    'w-10',
    'w-24',
    'w-14',
    'w-20',
] as const
const TITLE_WIDTHS = ['w-3/5', 'w-1/2', 'w-2/3', 'w-2/5'] as const
const FOOTER_PAGER_CELL_CLASSES = ['hidden sm:flex sm:w-11', 'flex w-10 sm:w-20', 'flex w-10 sm:w-20', 'hidden sm:flex sm:w-11'] as const

export const ArticleListSkeleton: FC = () => (
    <SiteMain data-page='article-list' aria-busy='true'>
        <PageBar eyebrow={ARTICLE_LIST_PAGE_BAR.EYEBROW} title={ARTICLE_LIST_PAGE_BAR.TITLE} />
        <div data-slot='article-list-body' className='flex flex-1 flex-col lg:flex-row'>
            <div
                aria-hidden='true'
                data-slot='article-filter-rail-skeleton'
                className={cn('hidden shrink-0 flex-col border-e border-border bg-sidebar lg:flex', SITE_TRACK.RAIL)}>
                <div className='flex flex-col border-b border-border'>
                    <SectionBar eyebrow='CATEGORY' title='카테고리' headingTag='h2' className='bg-sidebar' />
                    <div className='flex flex-col py-1'>
                        {CATEGORY_ROW_WIDTHS.map((width, index) => (
                            <div key={index} className='flex h-8 items-center justify-between gap-2 px-3.5'>
                                <Skeleton className={cn('h-3', width)} />
                                <Skeleton className='h-2.5 w-3' />
                            </div>
                        ))}
                    </div>
                </div>
                <SectionBar eyebrow='TAGS' title='태그' headingTag='h2' className='bg-sidebar' />
                <div className='flex flex-wrap gap-1.5 p-3.5'>
                    {TAG_CHIP_WIDTHS.map((width, index) => (
                        <Skeleton key={index} className={cn('h-5', width)} />
                    ))}
                </div>
            </div>
            <div data-slot='article-list-results' className='flex min-w-0 flex-1 flex-col'>
                <div aria-hidden='true' data-slot='article-filter-skeleton' className='flex flex-col border-b border-border bg-card lg:hidden'>
                    <div className='flex h-11 items-center gap-1.5 overflow-hidden px-3.5'>
                        {CATEGORY_CHIP_WIDTHS.map((width, index) => (
                            <Skeleton key={index} className={cn('h-7 shrink-0', width)} />
                        ))}
                    </div>
                    <div className='flex items-center gap-2 border-t border-border p-2'>
                        <Skeleton className='h-8 w-28 shrink-0' />
                        <Skeleton className='h-8 min-w-0 flex-1' />
                        <Skeleton className='h-8 w-11 shrink-0' />
                    </div>
                </div>
                <div
                    aria-hidden='true'
                    data-slot='article-search-bar-skeleton'
                    className='hidden h-9 items-stretch border-b border-border bg-card lg:flex'>
                    <div className='flex min-w-0 flex-1 items-center gap-2.5 px-3.5'>
                        <Skeleton className='size-3.5' />
                        <Skeleton className='h-3 w-40' />
                    </div>
                    <div className={cn('flex items-center justify-center border-s border-border', SITE_TRACK.LINK)}>
                        <Skeleton className='h-3 w-6' />
                    </div>
                </div>
                <div className='flex flex-1 flex-col bg-background'>
                    <ul aria-label={`${ARTICLE_LIST_LEDGER_LABEL} 불러오는 중`} className={ARTICLE_LIST_LEDGER_CLASS}>
                        {Array.from({ length: ARTICLE_LIST_PAGE_SIZE }, (_, index) => (
                            <li key={index} aria-hidden='true' className='border-b border-border bg-card'>
                                <div className={LEDGER_ROW_GRID_CLASS}>
                                    <div className={cn('flex h-lh items-center text-2xs', LEDGER_CELL_CLASS.DATE)}>
                                        <Skeleton className='h-2.5 w-16' />
                                    </div>
                                    <div className={cn('flex h-lh items-center text-2xs md:text-xs', LEDGER_CELL_CLASS.CATEGORY)}>
                                        <Skeleton className='h-2.5 w-14' />
                                    </div>
                                    <div className={cn('flex h-lh items-center text-sm leading-snug', LEDGER_CELL_CLASS.TITLE)}>
                                        <Skeleton className={cn('h-3.5', TITLE_WIDTHS[index % TITLE_WIDTHS.length])} />
                                    </div>
                                    <div className={cn('flex flex-col text-xs leading-relaxed', LEDGER_CELL_CLASS.EXCERPT)}>
                                        <div className='flex h-lh items-center'>
                                            <Skeleton className='h-2.5 w-full' />
                                        </div>
                                        <div className='flex h-lh items-center'>
                                            <Skeleton className='h-2.5 w-3/4' />
                                        </div>
                                    </div>
                                    <div className={cn('flex h-lh items-center gap-2.5 text-3xs', LEDGER_CELL_CLASS.TAGS)}>
                                        <Skeleton className='h-2 w-12' />
                                        <Skeleton className='h-2 w-10' />
                                    </div>
                                    <div className={cn('flex h-lh items-center text-2xs', LEDGER_CELL_CLASS.READING)}>
                                        <Skeleton className='h-2.5 w-6' />
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
                <div aria-hidden='true' className='flex shrink-0 items-stretch border-y border-border bg-card'>
                    <div className='flex h-9 min-w-0 flex-1 items-center px-3.5'>
                        <Skeleton className='h-2.5 w-16' />
                    </div>
                    {FOOTER_PAGER_CELL_CLASSES.map((cellClassName, index) => (
                        <div key={index} className={cn('h-9 shrink-0 items-center justify-center border-s border-border', cellClassName)}>
                            <Skeleton className='size-3' />
                        </div>
                    ))}
                    <div className={cn('flex h-9 shrink-0 items-center justify-center border-s border-border', SITE_TRACK.TEXT)}>
                        <Skeleton className='h-2.5 w-6' />
                    </div>
                </div>
            </div>
        </div>
    </SiteMain>
)
