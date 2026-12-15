'use client'

import { TriangleAlert } from 'lucide-react'
import { useEffect, useRef, useState, type FC } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@sharpening/shadcn/components/alert'
import { Button } from '@sharpening/shadcn/components/button'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { LOG_SCROLL_INTENT_EVENTS } from '@features/log/log-feed.constant'
import { RetryButton } from '@features/state/retry-button.client'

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

export const LogFeedEnd: FC<LogFeedEndProps> = ({ status, hasMore, loadedCount, totalCount, firstEntryLabel, onLoadMore, onRetry }) => {
    const sentinelRef = useRef<HTMLDivElement>(null)

    const [isScrollIntended, setIsScrollIntended] = useState(false)

    const isAutoLoadable = isScrollIntended && hasMore && status === 'idle'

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
            <div data-slot='log-feed-end' data-status='error' className='border-t border-border bg-card p-3.5 sm:px-4'>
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
            <div
                data-slot='log-feed-end'
                data-status='loading'
                aria-busy='true'
                className='flex h-12 items-center justify-center gap-2 border-t border-border bg-card'>
                <Spinner label='다음 로그 불러오는 중' />
                <span className='text-2xs text-muted-foreground'>불러오는 중</span>
            </div>
        )
    }

    if (hasMore) {
        return (
            <div
                ref={sentinelRef}
                data-slot='log-feed-end'
                data-status='more'
                className='flex h-12 items-center justify-center gap-3 border-t border-border bg-card'>
                <span className='font-mono text-2xs tabular-nums text-muted-foreground'>
                    <span className='text-foreground'>{loadedCount}</span> / {totalCount}
                </span>
                <Button type='button' variant='outline' size='sm' data-slot='log-load-more' onClick={onLoadMore}>
                    더 불러오기
                </Button>
            </div>
        )
    }

    return (
        <div
            data-slot='log-feed-end'
            data-status='end'
            className='flex h-12 items-center justify-center gap-1.5 border-t border-border bg-card px-3.5 text-2xs text-muted-foreground'>
            <span className='truncate'>처음 로그까지 모두 봤습니다</span>
            <span aria-hidden='true'>·</span>
            <span className='font-mono tabular-nums'>{firstEntryLabel}</span>
        </div>
    )
}
