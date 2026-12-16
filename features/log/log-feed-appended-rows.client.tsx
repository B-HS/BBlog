'use client'

import { use, type FC } from 'react'
import { LogEntryRow } from '@features/log/log-entry-row'
import { LogFeedContext } from '@features/log/log-feed-context.client'

export const LogFeedAppendedRows: FC = () => {
    const { appendedEntries, avatarSrc } = use(LogFeedContext)

    return appendedEntries.map((entry) => <LogEntryRow key={entry.id} entry={entry} avatarSrc={avatarSrc} />)
}
