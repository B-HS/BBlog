'use client'

import { ArrowDown, TriangleAlert } from 'lucide-react'
import { use, useEffect, useRef, type FC, type MouseEvent } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@sharpening/shadcn/components/alert'
import { Button } from '@sharpening/shadcn/components/button'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { cn } from '@sharpening/shadcn/lib/cn'
import { LogFeedContext } from '@features/log/log-feed-context.client'
import { LOG_FEED_BAR_CLASS_NAME, LOG_FEED_CELL_TEXT_CLASS_NAME } from '@features/log/log-feed-bar.constant'
import { LogFeedCount } from '@features/log/log-feed-count'
import { LogFeedEndMarker } from '@features/log/log-feed-end-marker'
import { RetryButton } from '@features/state/retry-button.client'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

const PRIMARY_MOUSE_BUTTON = 0

const isPlainLeftClick = (event: MouseEvent<HTMLAnchorElement>) =>
    event.button === PRIMARY_MOUSE_BUTTON && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

export const LogFeedEnd: FC = () => {
    const sentinelRef = useRef<HTMLDivElement>(null)

    const { status, hasMore, loadedCount, total, nextPageHref, oldestCreatedAt, loadMore } = use(LogFeedContext)
    const isAutoLoadable = hasMore && status === 'idle'

    const handleLoadMoreClick = (event: MouseEvent<HTMLAnchorElement>) => {
        if (event.defaultPrevented || !isPlainLeftClick(event)) return

        event.preventDefault()
        void loadMore()
    }

    useEffect(() => {
        const target = sentinelRef.current
        if (!target || !isAutoLoadable) return

        const observer = new IntersectionObserver(([entry]) => {
            if (entry?.isIntersecting) void loadMore()
        })
        observer.observe(target)

        return () => observer.disconnect()
    }, [isAutoLoadable, loadMore])

    if (status === 'error') {
        return (
            <div data-slot='log-feed-end' data-status='error' className='shrink-0 border-b border-border bg-card p-3.5'>
                <Alert variant='destructive' className='gap-3 sm:flex-row sm:items-center sm:justify-between'>
                    <div className='flex min-w-0 flex-col gap-1'>
                        <AlertTitle>
                            <TriangleAlert aria-hidden='true' className='text-destructive' />
                            다음 로그를 불러오지 못했습니다
                        </AlertTitle>
                        <AlertDescription>이미 불러온 로그는 그대로 남아 있습니다. 잠시 뒤 다시 시도해 주세요.</AlertDescription>
                    </div>
                    <RetryButton onRetry={loadMore} />
                </Alert>
            </div>
        )
    }

    if (status === 'loading') {
        return (
            <div data-slot='log-feed-end' data-status='loading' aria-busy='true' className={LOG_FEED_BAR_CLASS_NAME}>
                <LogFeedCount shownCount={loadedCount} totalCount={total} />
                <span className={LOG_FEED_CELL_TEXT_CLASS_NAME}>
                    <Spinner label='다음 로그 불러오는 중' className='size-3.5' />
                    <span className='truncate'>불러오는 중</span>
                </span>
            </div>
        )
    }

    if (hasMore) {
        return (
            <div ref={sentinelRef} data-slot='log-feed-end' data-status='more' className={cn(LOG_FEED_BAR_CLASS_NAME, 'justify-between')}>
                <LogFeedCount shownCount={loadedCount} totalCount={total} />
                <div className={cn('flex shrink-0 items-stretch border-s border-border *:min-w-0 *:flex-1', SITE_TRACK.TEXT)}>
                    <Button asChild variant='ghost' size='bar-sm' className='px-0 text-muted-foreground hover:text-foreground'>
                        <a href={nextPageHref} data-slot='log-load-more' aria-label='더 불러오기' onClick={handleLoadMoreClick}>
                            <ArrowDown aria-hidden='true' />
                            <span className='hidden sm:inline'>더 불러오기</span>
                        </a>
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div data-slot='log-feed-end' data-status='end' className={LOG_FEED_BAR_CLASS_NAME}>
            <LogFeedCount shownCount={loadedCount} totalCount={total} />
            <LogFeedEndMarker oldestCreatedAt={oldestCreatedAt} />
        </div>
    )
}
