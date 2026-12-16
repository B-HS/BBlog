import type { FC } from 'react'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { cn } from '@sharpening/shadcn/lib/cn'
import { CommentListSkeleton } from '@features/comment/comment-list-skeleton'
import { SITE_TRACK } from '@lib/layout/site-track.constant'
import { PageBar } from '@widgets/page-bar/page-bar'
import {
    POST_DETAIL_AREA_CLASS_NAME,
    POST_DETAIL_ASIDE_CLASS_NAME,
    POST_DETAIL_ASIDE_NAV_CLASS_NAME,
    POST_DETAIL_ASIDE_STICKY_CLASS_NAME,
    POST_DETAIL_GRID_CLASS_NAME,
    POST_DETAIL_RAIL_CLASS_NAME,
} from '@widgets/post-detail/post-detail-layout.constant'

const FACT_CELLS = [
    { id: 'written', className: cn('shrink-0 border-e border-border', SITE_TRACK.RAIL), valueClassName: 'h-4 w-20' },
    { id: 'updated', className: cn('shrink-0 border-e border-border', SITE_TRACK.NAV_CELL), valueClassName: 'h-4 w-20' },
    { id: 'reading', className: cn('shrink-0 border-e border-border', SITE_TRACK.NAV_CELL), valueClassName: 'h-4 w-10' },
    { id: 'comments', className: cn('shrink-0 border-e border-border', SITE_TRACK.NAV_CELL), valueClassName: 'h-4 w-6' },
    { id: 'tags', className: 'min-w-0 flex-1', valueClassName: 'h-5 w-48' },
] as const
const BODY_PARAGRAPHS = [
    ['w-full', 'w-full', 'w-11/12', 'w-2/3'],
    ['w-full', 'w-10/12', 'w-full', 'w-1/2'],
    ['w-full', 'w-full', 'w-3/4'],
] as const
const OWNER_LINK_COUNT = 4
const PAGER_CELL_SKELETONS = ['prev', 'next'].map((id) => (
    <div key={id} className='flex flex-col gap-1.5 bg-card p-4'>
        <Skeleton className='h-3 w-12' />
        <Skeleton className='h-4.5 w-4/5' />
        <Skeleton className='h-3.5 w-24' />
    </div>
))
const RELATED_ROW_COUNT = 4

export const PostDetailSkeleton: FC = () => (
    <>
        <PageBar eyebrow='ARTICLE'>
            <Skeleton className='h-3 w-24' />
        </PageBar>
        <div aria-busy='true' data-slot='post-detail-skeleton' className='flex flex-1 items-stretch'>
            <h1 className='sr-only'>글을 불러오는 중</h1>
            <div aria-hidden='true' className='flex min-w-0 flex-1 flex-col gap-px bg-border'>
                <div className='flex min-w-0 flex-col gap-4 bg-card p-4 sm:p-6'>
                    <Skeleton className='h-5 w-16' />
                    <div className='flex flex-col gap-1'>
                        <Skeleton className='h-7 w-full sm:h-9.5 sm:w-3/5' />
                        <Skeleton className='h-7 w-2/3 sm:hidden' />
                    </div>
                    <Skeleton className='h-4 w-56 xl:hidden' />
                </div>
                <div className='hidden min-w-0 items-stretch bg-card xl:flex'>
                    {FACT_CELLS.map((cell) => (
                        <div key={cell.id} className={cn('flex flex-col gap-2.5 px-6 py-4', cell.className)}>
                            <Skeleton className='h-3 w-14' />
                            <Skeleton className={cell.valueClassName} />
                        </div>
                    ))}
                </div>
                <div className='flex h-9 items-center bg-card px-3.5 lg:hidden'>
                    <Skeleton className='h-3 w-24' />
                </div>
                <div className={POST_DETAIL_GRID_CLASS_NAME}>
                    <div className={cn('flex min-w-0 flex-col gap-8 bg-card p-4 sm:p-6', POST_DETAIL_AREA_CLASS_NAME.BODY)}>
                        {BODY_PARAGRAPHS.map((lines, paragraphIndex) => (
                            <div key={paragraphIndex} className='flex flex-col gap-2.5'>
                                {paragraphIndex > 0 ? <Skeleton className='mb-2 h-5 w-1/3' /> : null}
                                {lines.map((width, lineIndex) => (
                                    <Skeleton key={lineIndex} className={cn('h-4', width)} />
                                ))}
                            </div>
                        ))}
                        <Skeleton className='h-40 w-full' />
                    </div>
                    <div className='grid min-w-0 grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:hidden'>{PAGER_CELL_SKELETONS}</div>
                    <div className={cn(POST_DETAIL_ASIDE_CLASS_NAME, POST_DETAIL_AREA_CLASS_NAME.ASIDE)}>
                        <div className={POST_DETAIL_ASIDE_STICKY_CLASS_NAME}>
                            <div className='flex items-start gap-3 p-4'>
                                <Skeleton className='size-11 shrink-0' />
                                <div className='flex flex-1 flex-col gap-1'>
                                    <Skeleton className='h-5 w-28' />
                                    <Skeleton className='h-5 w-28' />
                                    <Skeleton className='h-4 w-12' />
                                    <Skeleton className='mt-1 h-4.5 w-20' />
                                </div>
                            </div>
                            <div className='flex flex-col border-t border-border lg:border-b'>
                                {Array.from({ length: OWNER_LINK_COUNT }, (_, index) => (
                                    <div
                                        key={index}
                                        className='flex h-8.5 items-center justify-between border-b border-border px-3.5 last:border-b-0'>
                                        <Skeleton className='h-3.5 w-16' />
                                        <Skeleton className='h-3 w-24' />
                                    </div>
                                ))}
                            </div>
                            <div className={POST_DETAIL_ASIDE_NAV_CLASS_NAME}>
                                <div className='hidden grid-cols-1 gap-px bg-border lg:grid'>{PAGER_CELL_SKELETONS}</div>
                                <div className='flex h-9 items-center border-y border-border px-3.5'>
                                    <Skeleton className='h-3 w-36' />
                                </div>
                                <div className='flex flex-col'>
                                    {Array.from({ length: RELATED_ROW_COUNT }, (_, index) => (
                                        <div key={index} className='flex flex-col gap-1 border-b border-border px-3.5 py-2'>
                                            <Skeleton className='h-4.5 w-4/5' />
                                            <Skeleton className='h-3.5 w-24' />
                                        </div>
                                    ))}
                                </div>
                                <div className='flex h-9 items-center justify-between px-3.5'>
                                    <Skeleton className='h-3 w-28' />
                                    <Skeleton className='size-3' />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className={cn('flex min-w-0 flex-col bg-card', POST_DETAIL_AREA_CLASS_NAME.COMMENTS)}>
                        <div className='flex h-9 items-center border-b border-border px-3.5'>
                            <Skeleton className='h-3 w-20' />
                        </div>
                        <CommentListSkeleton />
                    </div>
                </div>
            </div>
            <div aria-hidden='true' data-slot='scrollbar-toc-rail' className={POST_DETAIL_RAIL_CLASS_NAME} />
        </div>
    </>
)
