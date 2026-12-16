'use client'

import { createContext } from 'react'
import type { LogEntry } from '@features/log/log-entry.type'
import { createLogPageHref } from '@features/log/create-log-page-href'
import { LOG_FIRST_PAGE } from '@features/log/log-feed.constant'

export type LogFeedStatus = 'idle' | 'loading' | 'error'

export const LogFeedContext = createContext<{
    appendedEntries: LogEntry[]
    avatarSrc: string
    status: LogFeedStatus
    hasMore: boolean
    loadedCount: number
    total: number
    nextPageHref: string
    oldestCreatedAt: string | null
    loadMore: () => Promise<void>
    removeEntry: (entryId: string) => void
    resetAppended: () => void
}>({
    appendedEntries: [],
    avatarSrc: '',
    status: 'idle',
    hasMore: false,
    loadedCount: 0,
    total: 0,
    nextPageHref: createLogPageHref(LOG_FIRST_PAGE),
    oldestCreatedAt: null,
    loadMore: async () => undefined,
    removeEntry: () => undefined,
    resetAppended: () => undefined,
})
