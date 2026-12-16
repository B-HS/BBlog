'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useState, type FC, type ReactNode } from 'react'
import { MESSAGE_PAGE_SIZE } from '@entities/message.constant'
import { messagePageQueryOptions } from '@entities/message.client'
import type { LogEntry } from '@features/log/log-entry.type'
import { createLogPageHref } from '@features/log/create-log-page-href'
import { LogFeedContext, type LogFeedStatus } from '@features/log/log-feed-context.client'
import { toLogEntry } from '@features/log/to-log-entry'

type LogFeedProviderProps = {
    serverEntryIds: string[]
    serverOldestCreatedAt: string | null
    serverHasMore: boolean
    total: number
    avatarSrc: string
    children: ReactNode
}

type FetchedEntries = { entries: LogEntry[]; hasMore: boolean }

const FRESH_STALE_TIME_MS = 0

export const LogFeedProvider: FC<LogFeedProviderProps> = ({ serverEntryIds, serverOldestCreatedAt, serverHasMore, total, avatarSrc, children }) => {
    const [fetched, setFetched] = useState<FetchedEntries | null>(null)
    const [status, setStatus] = useState<LogFeedStatus>('idle')

    const queryClient = useQueryClient()
    const serverEntryIdSet = new Set(serverEntryIds)
    const appendedEntries = (fetched?.entries ?? []).filter((entry) => !serverEntryIdSet.has(entry.id))
    const loadedCount = serverEntryIds.length + appendedEntries.length
    const hasMore = fetched ? fetched.hasMore : serverHasMore
    const nextPage = Math.floor(loadedCount / MESSAGE_PAGE_SIZE) + 1

    const loadMore = async () => {
        if (status === 'loading' || !hasMore) return

        setStatus('loading')
        try {
            const page = await queryClient.fetchQuery({ ...messagePageQueryOptions(nextPage), staleTime: FRESH_STALE_TIME_MS })
            const knownIds = new Set([...serverEntryIds, ...appendedEntries.map((entry) => entry.id)])
            const newEntries = page.content.filter((message) => !knownIds.has(message.id)).map(toLogEntry)
            setFetched({ entries: [...appendedEntries, ...newEntries], hasMore: page.next !== null && newEntries.length > 0 })
            setStatus('idle')
        } catch {
            setStatus('error')
        }
    }

    const removeEntry = (entryId: string) =>
        setFetched((previous) => previous && { ...previous, entries: previous.entries.filter((entry) => entry.id !== entryId) })

    const resetAppended = () => {
        setFetched(null)
        setStatus('idle')
    }

    return (
        <LogFeedContext
            value={{
                appendedEntries,
                avatarSrc,
                status,
                hasMore,
                loadedCount,
                total,
                nextPageHref: createLogPageHref(nextPage),
                oldestCreatedAt: appendedEntries.at(-1)?.createdAt ?? serverOldestCreatedAt,
                loadMore,
                removeEntry,
                resetAppended,
            }}>
            {children}
        </LogFeedContext>
    )
}
