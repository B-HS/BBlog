'use client'

import { ArrowDown, TriangleAlert } from 'lucide-react'
import { useEffect, useRef, useState, type FC } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@sharpening/shadcn/components/alert'
import { Button } from '@sharpening/shadcn/components/button'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { cn } from '@sharpening/shadcn/lib/cn'
import { LOG_SCROLL_INTENT_EVENTS } from '@features/log/log-feed.constant'
import { RetryButton } from '@features/state/retry-button.client'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

export type LogFeedEndStatus = 'idle' | 'loading' | 'error'

type LogFeedEndProps = {
    status: LogFeedEndStatus
    hasMore: boolean
    loadedCount: number
    totalCount: number
    firstEntryLabel: string
    onLoadMore: () => void
    onRetry: () => void
}

const BAR_CLASS_NAME = 'flex h-9 shrink-0 items-stretch border-b border-border bg-card'
const CELL_TEXT_CLASS_NAME = 'flex min-w-0 items-center gap-1.5 px-3.5 text-2xs leading-none text-muted-foreground'

export const LogFeedEnd: FC<LogFeedEndProps> = ({ status, hasMore, loadedCount, totalCount, firstEntryLabel, onLoadMore, onRetry }) => {
    const sentinelRef = useRef<HTMLDivElement>(null)

    const [isScrollIntended, setIsScrollIntended] = useState(false)

    const isAutoLoadable = isScrollIntended && hasMore && status === 'idle'
    const countCell = (
        <span
            data-slot='log-feed-count'
            className={cn(CELL_TEXT_CLASS_NAME, 'shrink-0 border-e border-border font-mono tabular-nums', SITE_TRACK.RAIL)}>
            <span className='text-foreground'>{loadedCount}</span>
            <span>/ {totalCount}</span>
        </span>
    )

    useEffect(() => {
        const markIntent = () => setIsScrollIntended(true)
        LOG_SCROLL_INTENT_EVENTS.forEach((name) => window.addEventListener(name, markIntent, { once: true, passive: true }))

        return () => LOG_SCROLL_INTENT_EVENTS.forEach((name) => window.removeEventListener(name, markIntent))
    }, [])

    useEffect(() => {
        const target = sentinelRef.current
        if (!target || !isAutoLoadable) {
            return
        }

        const observer = new IntersectionObserver(([entry]) => {
            if (entry?.isIntersecting) {
                onLoadMore()
            }
        })
        observer.observe(target)

        return () => observer.disconnect()
    }, [isAutoLoadable, onLoadMore])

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
                    <RetryButton onRetry={onRetry} />
                </Alert>
            </div>
        )
    }

    if (status === 'loading') {
        return (
            <div data-slot='log-feed-end' data-status='loading' aria-busy='true' className={BAR_CLASS_NAME}>
                {countCell}
                <span className={CELL_TEXT_CLASS_NAME}>
                    <Spinner label='다음 로그 불러오는 중' className='size-3.5' />
                    <span className='truncate'>불러오는 중</span>
                </span>
            </div>
        )
    }

    if (hasMore) {
        return (
            <div ref={sentinelRef} data-slot='log-feed-end' data-status='more' className={cn(BAR_CLASS_NAME, 'justify-between')}>
                {countCell}
                <div className={cn('flex shrink-0 items-stretch border-s border-border *:min-w-0 *:flex-1', SITE_TRACK.TEXT)}>
                    <Button
                        type='button'
                        variant='ghost'
                        size='bar-sm'
                        data-slot='log-load-more'
                        aria-label='더 불러오기'
                        onClick={onLoadMore}
                        className='px-0 text-muted-foreground hover:text-foreground'>
                        <ArrowDown aria-hidden='true' />
                        <span className='hidden sm:inline'>더 불러오기</span>
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div data-slot='log-feed-end' data-status='end' className={BAR_CLASS_NAME}>
            {countCell}
            <span className={CELL_TEXT_CLASS_NAME}>
                <span className='truncate'>처음 로그까지 모두 봤습니다</span>
                <span aria-hidden='true'>·</span>
                <span className='shrink-0 font-mono tabular-nums'>{firstEntryLabel}</span>
            </span>
        </div>
    )
}
