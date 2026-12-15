import type { FC } from 'react'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { cn } from '@sharpening/shadcn/lib/cn'

type HomeRowSkeletonProps = {
    titleWidthClass: string
    hasLeading?: boolean
    hasDescription?: boolean
    hasTrailing?: boolean
}

export const HomeRowSkeleton: FC<HomeRowSkeletonProps> = ({ titleWidthClass, hasLeading = false, hasDescription = false, hasTrailing = true }) => (
    <li className='border-b border-border last:border-b-0'>
        <div className='flex items-center justify-between gap-3 px-3.5 py-2'>
            <div className='flex min-w-0 flex-1 items-center gap-2.5'>
                {hasLeading ? <Skeleton className='h-2.5 w-14 shrink-0' /> : null}
                <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
                    <div className='flex h-lh items-center text-xs leading-normal'>
                        <Skeleton className={cn('h-3', titleWidthClass)} />
                    </div>
                    {hasDescription ? (
                        <div className='flex flex-col text-2xs leading-normal'>
                            <div className='flex h-lh items-center'>
                                <Skeleton className='h-2.5 w-full' />
                            </div>
                            <div className='flex h-lh items-center'>
                                <Skeleton className='h-2.5 w-2/3' />
                            </div>
                        </div>
                    ) : null}
                </div>
            </div>
            {hasTrailing ? <Skeleton className='h-2.5 w-12 shrink-0' /> : null}
        </div>
    </li>
)
