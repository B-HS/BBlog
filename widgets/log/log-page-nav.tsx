import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { cn } from '@sharpening/shadcn/lib/cn'
import { createLogPageHref } from '@features/log/create-log-page-href'
import { LOG_FEED_BAR_CLASS_NAME, LOG_FEED_CELL_TEXT_CLASS_NAME } from '@features/log/log-feed-bar.constant'
import { LogFeedCount } from '@features/log/log-feed-count'
import { LogFeedEndMarker } from '@features/log/log-feed-end-marker'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

type LogPageNavProps = {
    pageNumber: number
    totalPages: number
    shownCount: number
    totalCount: number
    oldestCreatedAt: string | null
}

const NAV_BUTTON_CLASS_NAME = 'px-0 text-muted-foreground hover:text-foreground'

export const LogPageNav: FC<LogPageNavProps> = ({ pageNumber, totalPages, shownCount, totalCount, oldestCreatedAt }) => {
    const isLastPage = pageNumber >= totalPages

    return (
        <nav aria-label='로그 쪽 이동' data-slot='log-feed-end' data-status='page' className={LOG_FEED_BAR_CLASS_NAME}>
            <LogFeedCount shownCount={shownCount} totalCount={totalCount} />
            {isLastPage ? (
                <LogFeedEndMarker oldestCreatedAt={oldestCreatedAt} hasCompactLabel className='flex-1' />
            ) : (
                <span data-slot='log-page-position' className={cn(LOG_FEED_CELL_TEXT_CLASS_NAME, 'flex-1 font-mono tabular-nums')}>
                    <span className='text-foreground'>{pageNumber}</span>
                    <span>/ {totalPages}쪽</span>
                </span>
            )}
            <div className={cn('flex shrink-0 items-stretch border-s border-border *:min-w-0 *:flex-1', SITE_TRACK.ICON)}>
                <Button asChild variant='ghost' size='bar-icon' className={NAV_BUTTON_CLASS_NAME}>
                    <Link href={createLogPageHref(pageNumber - 1)} rel='prev' data-slot='log-page-prev' aria-label='이전 쪽'>
                        <ChevronLeft aria-hidden='true' />
                    </Link>
                </Button>
            </div>
            <div className={cn('flex shrink-0 items-stretch border-s border-border *:min-w-0 *:flex-1', SITE_TRACK.TEXT)}>
                {isLastPage ? (
                    <Button type='button' variant='ghost' size='bar-sm' disabled aria-label='다음 쪽 없음' className={NAV_BUTTON_CLASS_NAME}>
                        <span className='hidden sm:inline'>다음 쪽</span>
                        <ChevronRight aria-hidden='true' />
                    </Button>
                ) : (
                    <Button asChild variant='ghost' size='bar-sm' className={NAV_BUTTON_CLASS_NAME}>
                        <Link href={createLogPageHref(pageNumber + 1)} rel='next' data-slot='log-page-next' aria-label='다음 쪽'>
                            <span className='hidden sm:inline'>다음 쪽</span>
                            <ChevronRight aria-hidden='true' />
                        </Link>
                    </Button>
                )}
            </div>
        </nav>
    )
}
