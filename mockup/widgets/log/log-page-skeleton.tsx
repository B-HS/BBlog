import type { FC } from 'react'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { cn } from '@sharpening/shadcn/lib/cn'
import { MESSAGE_PAGE_SIZE } from '@entities/message.constant'
import { LOG_PROFILE } from '@entities/owner.constant'
import { SiteMain } from '@lib/layout/site-main'
import { SITE_TRACK } from '@lib/layout/site-track.constant'
import { PageBar } from '@widgets/page-bar/page-bar'

export const LogPageSkeleton: FC = () => (
    <SiteMain data-page='log'>
        <PageBar eyebrow='LOG' title='로그' />
        <div data-slot='log-page-skeleton' aria-busy='true' className='flex flex-1 flex-col'>
            <div aria-hidden='true' className='flex shrink-0 flex-col border-b border-border bg-card'>
                <div className='md:hidden'>
                    <div className='flex items-center gap-3 px-3.5 py-3'>
                        <Skeleton className='size-10 shrink-0' />
                        <div className='flex flex-1 flex-col gap-2'>
                            <Skeleton className='h-lh w-32 text-sm' />
                            <Skeleton className='h-lh w-20 text-xs' />
                        </div>
                    </div>
                    <Skeleton className='h-9 border-t border-border' />
                </div>
                <div className='hidden flex-col md:flex'>
                    <Skeleton className='h-32 border-b border-border' />
                    <div className='flex items-stretch'>
                        <div className={cn('flex shrink-0 items-center gap-3 border-e border-border px-3.5 py-3', SITE_TRACK.RAIL)}>
                            <Skeleton className='size-10 shrink-0' />
                            <div className='flex flex-1 flex-col gap-2'>
                                <Skeleton className='h-lh w-28 text-sm' />
                                <Skeleton className='h-lh w-16 text-xs' />
                            </div>
                        </div>
                        <div className='grid min-w-0 flex-1 grid-cols-2 gap-px bg-border xl:flex xl:gap-0 xl:bg-card'>
                            {Array.from({ length: LOG_PROFILE.infoItems.length }, (_, index) => (
                                <div
                                    key={index}
                                    className='flex min-w-0 flex-col justify-center gap-1.5 bg-card px-3.5 py-3 xl:not-last:w-bar-cell xl:not-last:shrink-0 xl:not-last:border-e xl:not-last:border-border xl:last:flex-1'>
                                    <Skeleton className='h-lh w-12 text-2xs' />
                                    <Skeleton className='h-lh w-28 text-xs' />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            <ul aria-hidden='true' className='flex flex-1 flex-col bg-card'>
                {Array.from({ length: MESSAGE_PAGE_SIZE }, (_, index) => (
                    <li key={index} className='flex flex-col border-b border-border last:flex-1 xl:flex-row'>
                        <div className='px-3.5 pt-3.5 xl:w-rail xl:shrink-0 xl:border-e xl:border-border xl:pb-3.5'>
                            <div className='flex h-8 items-center gap-3'>
                                <Skeleton className='size-8 shrink-0' />
                                <div className='flex flex-1 flex-col gap-1'>
                                    <Skeleton className='h-lh w-28 text-xs' />
                                    <Skeleton className='h-lh w-24 text-2xs' />
                                </div>
                            </div>
                        </div>
                        <div className='flex min-w-0 flex-1 flex-col gap-2 px-3.5 pt-3 pb-3.5 xl:pt-3.5'>
                            <Skeleton className='h-lh w-full max-w-xl text-sm' />
                            <Skeleton className='h-lh w-2/3 max-w-sm text-sm' />
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    </SiteMain>
)
