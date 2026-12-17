import type { FC, ReactNode } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { SITE_SPLIT } from '@lib/layout/site-track.constant'
import { HomeIntro } from '@widgets/home/home-intro'

type HomeLayoutProps = {
    tagline: string
    notice?: ReactNode
    latest: ReactNode
    more?: ReactNode
}

export const HomeLayout: FC<HomeLayoutProps> = ({ tagline, notice, latest, more }) => {
    const hasMore = more !== undefined && more !== null

    return (
        <div
            data-slot='home-layout'
            className={cn(
                'flex flex-1 flex-col gap-px bg-border xl:grid [&>:last-child]:flex-1',
                SITE_SPLIT.XL_RAIL_CELL_GRID,
                hasMore ? 'xl:grid-rows-[auto_minmax(0,1fr)]' : 'xl:grid-rows-[minmax(0,1fr)]',
            )}>
            <div data-slot='home-lead' className='grid gap-px bg-border md:grid-cols-2 xl:col-start-1 xl:row-start-1 xl:grid-cols-1'>
                <HomeIntro tagline={tagline} />
                {notice}
            </div>
            <div
                data-slot='home-latest-cell'
                className={cn('flex min-w-0 flex-col bg-background xl:col-start-2 xl:row-start-1', hasMore && 'xl:row-span-2')}>
                {latest}
            </div>
            {hasMore ? (
                <div
                    data-slot='home-more'
                    className='flex flex-col gap-px bg-border md:grid md:grid-cols-2 xl:col-start-1 xl:row-start-2 xl:flex [&>:last-child]:flex-1'>
                    {more}
                </div>
            ) : null}
        </div>
    )
}
