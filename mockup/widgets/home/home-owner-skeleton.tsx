import type { FC } from 'react'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'

const STAT_CELL_COUNT = 3
const LINK_CELL_COUNT = 4

export const HomeOwnerSkeleton: FC = () => (
    <div aria-hidden='true' data-slot='home-owner-skeleton' className='flex flex-col bg-card'>
        <div className='flex items-start gap-3 p-4'>
            <Skeleton className='size-11 shrink-0' />
            <div className='flex min-w-0 flex-1 flex-col gap-1'>
                <div className='flex items-center justify-between gap-2'>
                    <div className='flex h-lh items-center text-sm'>
                        <Skeleton className='h-3.5 w-28' />
                    </div>
                    <Skeleton className='h-5 w-24' />
                </div>
                <div className='flex h-lh items-center text-2xs'>
                    <Skeleton className='h-2.5 w-12' />
                </div>
                <div className='mt-1 flex h-lh items-center text-xs leading-relaxed'>
                    <Skeleton className='h-3 w-20' />
                </div>
            </div>
        </div>
        <div className='grid grid-cols-3 border-t border-border bg-muted/20'>
            {Array.from({ length: STAT_CELL_COUNT }, (_, index) => (
                <div key={index} className='flex flex-col gap-0.5 border-s border-border px-3 py-2 first:border-s-0'>
                    <div className='flex h-lh items-center text-3xs'>
                        <Skeleton className='h-2 w-10' />
                    </div>
                    <div className='flex h-lh items-center text-xs'>
                        <Skeleton className='h-3 w-6' />
                    </div>
                </div>
            ))}
        </div>
        <div className='grid h-9 grid-cols-4 border-t border-border'>
            {Array.from({ length: LINK_CELL_COUNT }, (_, index) => (
                <div key={index} className='flex items-center justify-center border-s border-border first:border-s-0'>
                    <Skeleton className='size-3.5' />
                </div>
            ))}
        </div>
    </div>
)
