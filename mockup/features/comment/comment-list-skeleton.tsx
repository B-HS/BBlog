import type { FC } from 'react'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { cn } from '@sharpening/shadcn/lib/cn'
import { COMMENT_SKELETON_ROW_COUNT } from '@features/comment/comment.constant'
import { LineClipFrame } from '@lib/layout/line-clip-frame'

const BODY_LINE_WIDTHS = ['w-full', 'w-11/12', 'w-3/5'] as const

export const CommentListSkeleton: FC = () => (
    <LineClipFrame>
        <ul aria-hidden='true' data-slot='comment-list-skeleton' className='-mb-px flex flex-col'>
            {Array.from({ length: COMMENT_SKELETON_ROW_COUNT }, (_, index) => (
                <li key={index} className='flex gap-3 border-b border-border p-4'>
                    <Skeleton className='size-8 shrink-0' />
                    <div className='flex min-w-0 flex-1 flex-col gap-2'>
                        <div className='flex flex-col gap-1'>
                            <Skeleton className='h-4.5 w-20' />
                            <Skeleton className='h-3.5 w-28' />
                        </div>
                        <div className='flex flex-col gap-1.5'>
                            {BODY_LINE_WIDTHS.slice(0, index === 1 ? 1 : 3).map((width) => (
                                <Skeleton key={width} className={cn('h-3.5', width)} />
                            ))}
                        </div>
                    </div>
                </li>
            ))}
        </ul>
    </LineClipFrame>
)
