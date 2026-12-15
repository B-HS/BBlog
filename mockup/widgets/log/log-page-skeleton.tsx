import type { FC } from 'react'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { PageBar } from '@widgets/page-bar/page-bar'

const SKELETON_ROW_COUNT = 5
const SKELETON_INFO_COUNT = 4

export const LogPageSkeleton: FC = () => (
    <>
        <PageBar eyebrow='LOG' title='로그' />
        <div data-slot='log-page-skeleton' aria-busy='true' className='grid flex-1 gap-px bg-border xl:grid-cols-12'>
            <div aria-hidden='true' className='bg-background xl:col-span-4 4xl:col-span-3'>
                <div className='flex flex-col border-border bg-card xl:border-b'>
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
                    <div className='hidden md:grid md:grid-cols-[var(--sp-dim-sidebar-width)_minmax(0,1fr)] xl:grid-cols-1'>
                        <Skeleton className='h-28 md:col-span-2 xl:col-span-1 xl:aspect-3/1 xl:h-auto' />
                        <div className='flex items-start gap-3 border-b border-border p-4 md:border-e xl:border-e-0'>
                            <Skeleton className='size-14 shrink-0' />
                            <div className='flex flex-1 flex-col gap-2'>
                                <Skeleton className='h-lh w-32 text-sm' />
                                <Skeleton className='h-lh w-20 text-xs' />
                            </div>
                        </div>
                        <div className='flex flex-col'>
                            {Array.from({ length: SKELETON_INFO_COUNT }, (_, index) => (
                                <div key={index} className='flex items-center justify-between gap-3 border-b border-border px-3 py-2 last:border-b-0'>
                                    <Skeleton className='h-lh w-14 text-xs' />
                                    <Skeleton className='h-lh w-28 text-xs' />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            <div aria-hidden='true' className='flex flex-col bg-card xl:col-span-8 4xl:col-span-9'>
                {Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
                    <div key={index} className='flex items-start gap-3 border-b border-border px-3.5 py-3.5 last:border-b-0 sm:px-4'>
                        <Skeleton className='size-8 shrink-0' />
                        <div className='flex min-w-0 flex-1 flex-col gap-2'>
                            <div className='flex h-8 flex-col justify-center gap-1'>
                                <Skeleton className='h-lh w-28 text-xs' />
                                <Skeleton className='h-lh w-24 text-2xs' />
                            </div>
                            <Skeleton className='h-lh w-full max-w-3xl text-sm' />
                            <Skeleton className='h-lh w-2/3 max-w-xl text-sm' />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </>
)
