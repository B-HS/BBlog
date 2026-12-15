import type { FC } from 'react'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { cn } from '@sharpening/shadcn/lib/cn'
import { CommentListSkeleton } from '@features/comment/comment-list-skeleton'
import { PageBar } from '@widgets/page-bar/page-bar'
import { POST_DETAIL_BAND_CLASS_NAME, POST_DETAIL_SPAN_CLASS_NAME } from '@widgets/post-detail/post-detail-layout.constant'

const FACT_TILE_COUNT = 4
const BODY_PARAGRAPHS = [
    ['w-full', 'w-full', 'w-11/12', 'w-2/3'],
    ['w-full', 'w-10/12', 'w-full', 'w-1/2'],
    ['w-full', 'w-full', 'w-3/4'],
] as const
const RELATED_ROW_COUNT = 4

export const PostDetailSkeleton: FC = () => (
    <>
        <PageBar eyebrow='ARTICLE'>
            <Skeleton className='h-3 w-24' />
        </PageBar>
        <div aria-busy='true' data-slot='post-detail-skeleton' className='flex flex-1 items-stretch'>
            <h1 className='sr-only'>글을 불러오는 중</h1>
            <div aria-hidden='true' className='flex min-w-0 flex-1 flex-col gap-px bg-border'>
                <div className={POST_DETAIL_BAND_CLASS_NAME}>
                    <div className={cn('flex min-w-0 flex-col gap-4 bg-card p-4 sm:p-6', POST_DETAIL_SPAN_CLASS_NAME.HEAD)}>
                        <Skeleton className='h-5 w-16' />
                        <div className='flex flex-col gap-1.5'>
                            <Skeleton className='h-7 w-full max-w-2xl sm:h-8' />
                            <Skeleton className='h-7 w-2/3 max-w-md sm:h-8' />
                        </div>
                        <Skeleton className='h-4 w-56 xl:hidden' />
                    </div>
                    <div className={cn('hidden min-w-0 flex-wrap content-stretch gap-px bg-border xl:flex', POST_DETAIL_SPAN_CLASS_NAME.FACTS)}>
                        {Array.from({ length: FACT_TILE_COUNT }, (_, index) => (
                            <div key={index} className='flex grow basis-36 flex-col justify-between gap-2.5 bg-card p-3.5 sm:p-4'>
                                <Skeleton className='h-2.5 w-14' />
                                <Skeleton className='h-4 w-20' />
                            </div>
                        ))}
                        <div className='flex basis-full flex-col gap-2.5 bg-card p-3.5 sm:p-4'>
                            <Skeleton className='h-2.5 w-10' />
                            <Skeleton className='h-5 w-48' />
                        </div>
                    </div>
                </div>
                <div className='flex h-9 items-center bg-card px-3.5 lg:hidden'>
                    <Skeleton className='h-3 w-24' />
                </div>
                <div className={cn(POST_DETAIL_BAND_CLASS_NAME, 'flex-1')}>
                    <div className={cn('flex min-w-0 flex-col gap-8 bg-card p-4 sm:p-6', POST_DETAIL_SPAN_CLASS_NAME.BODY)}>
                        {BODY_PARAGRAPHS.map((lines, paragraphIndex) => (
                            <div key={paragraphIndex} className='flex max-w-4xl flex-col gap-2.5'>
                                {paragraphIndex > 0 ? <Skeleton className='mb-2 h-5 w-1/3' /> : null}
                                {lines.map((width, lineIndex) => (
                                    <Skeleton key={lineIndex} className={cn('h-4', width)} />
                                ))}
                            </div>
                        ))}
                        <Skeleton className='h-40 w-full max-w-4xl' />
                    </div>
                    <div className={cn('flex min-w-0 flex-col bg-card', POST_DETAIL_SPAN_CLASS_NAME.ASIDE)}>
                        <div className='flex items-start gap-3 border-b border-border p-4'>
                            <Skeleton className='size-11 shrink-0' />
                            <div className='flex flex-1 flex-col gap-1.5'>
                                <Skeleton className='h-4 w-32' />
                                <Skeleton className='h-3 w-16' />
                                <Skeleton className='mt-1 h-3.5 w-24' />
                            </div>
                        </div>
                        <div className='flex h-9 items-center border-b border-border px-3.5'>
                            <Skeleton className='h-3 w-28' />
                        </div>
                        <div className='flex flex-col'>
                            {Array.from({ length: RELATED_ROW_COUNT }, (_, index) => (
                                <div key={index} className='flex flex-col gap-1 border-b border-border px-3.5 py-2 last:border-b-0'>
                                    <Skeleton className='h-4.5 w-4/5' />
                                    <Skeleton className='h-3.5 w-24' />
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className={cn('flex min-w-0 flex-col bg-card', POST_DETAIL_SPAN_CLASS_NAME.COMMENTS)}>
                        <div className='flex h-9 items-center border-b border-border px-3.5'>
                            <Skeleton className='h-3 w-20' />
                        </div>
                        <CommentListSkeleton />
                    </div>
                </div>
            </div>
            <div aria-hidden='true' data-slot='scrollbar-toc-rail' className='hidden w-10 shrink-0 border-s border-border bg-sidebar lg:block' />
        </div>
    </>
)
