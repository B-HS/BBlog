import type { FC } from 'react'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { cn } from '@sharpening/shadcn/lib/cn'

type PostCardSkeletonProps = {
    hasTags?: boolean
    className?: string
}

export const PostCardSkeleton: FC<PostCardSkeletonProps> = ({ hasTags = true, className }) => (
    <li aria-hidden='true' className={cn('flex min-w-0', className)}>
        <div data-slot='post-card-skeleton' className='flex min-w-0 flex-1 flex-col justify-between bg-card'>
            <div className='flex flex-col gap-2 p-4'>
                <div className='flex items-center justify-between gap-2'>
                    <Skeleton className='h-5 w-20' />
                    <Skeleton className='h-3 w-24' />
                </div>
                <div className='flex flex-col text-sm leading-snug'>
                    <div className='flex h-lh items-center'>
                        <Skeleton className='h-3.5 w-full' />
                    </div>
                    <div className='flex h-lh items-center'>
                        <Skeleton className='h-3.5 w-3/5' />
                    </div>
                </div>
                <div className='flex flex-col text-xs leading-relaxed'>
                    <div className='flex h-lh items-center'>
                        <Skeleton className='h-2.5 w-full' />
                    </div>
                    <div className='flex h-lh items-center'>
                        <Skeleton className='h-2.5 w-4/5' />
                    </div>
                </div>
            </div>
            {hasTags ? (
                <div className='flex items-center gap-2.5 border-t border-border bg-muted/20 px-4 py-2'>
                    <div className='flex h-lh items-center text-3xs'>
                        <Skeleton className='h-2 w-12' />
                    </div>
                    <div className='flex h-lh items-center text-3xs'>
                        <Skeleton className='h-2 w-10' />
                    </div>
                </div>
            ) : null}
        </div>
    </li>
)
