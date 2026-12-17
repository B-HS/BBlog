import type { FC } from 'react'
import { MESSAGE_PAGE_SIZE } from '@entities/message.constant'
import type { MessagePage } from '@entities/message.schema'
import { LOG_AVATAR_SRC } from '@entities/owner.constant'
import { LogComposer } from '@features/log/log-composer.client'
import { LogEmpty } from '@features/log/log-empty.client'
import { LogEntryRow } from '@features/log/log-entry-row'
import { LogFeedAppendedRows } from '@features/log/log-feed-appended-rows.client'
import { LogFeedEnd } from '@features/log/log-feed-end.client'
import { LogFeedProvider } from '@features/log/log-feed-provider.client'
import { LOG_FIRST_PAGE } from '@features/log/log-feed.constant'
import { toLogEntry } from '@features/log/to-log-entry'
import { LogPageNav } from '@widgets/log/log-page-nav'

type LogBoardProps = {
    page: MessagePage
    pageNumber: number
    authorName: string
}

const BOARD_CLASS_NAME = 'flex min-w-0 flex-1 flex-col'
const LIST_CLASS_NAME = 'flex flex-1 flex-col bg-card'

export const LogBoard: FC<LogBoardProps> = ({ page, pageNumber, authorName }) => {
    const entries = page.content.map(toLogEntry)
    const oldestCreatedAt = entries.at(-1)?.createdAt ?? null
    const rows = entries.map((entry) => <LogEntryRow key={entry.id} entry={entry} avatarSrc={LOG_AVATAR_SRC} />)

    if (pageNumber > LOG_FIRST_PAGE) {
        return (
            <div data-slot='log-board' className={BOARD_CLASS_NAME}>
                <ul aria-label='로그 목록' className={LIST_CLASS_NAME}>
                    {rows}
                </ul>
                <LogPageNav
                    pageNumber={pageNumber}
                    totalPages={page.totalPages}
                    shownCount={(pageNumber - 1) * MESSAGE_PAGE_SIZE + entries.length}
                    totalCount={page.totalElements}
                    oldestCreatedAt={oldestCreatedAt}
                />
            </div>
        )
    }

    return (
        <LogFeedProvider
            serverEntryIds={entries.map((entry) => entry.id)}
            serverOldestCreatedAt={oldestCreatedAt}
            serverHasMore={pageNumber < page.totalPages}
            total={page.totalElements}
            avatarSrc={LOG_AVATAR_SRC}>
            <div data-slot='log-board' className={BOARD_CLASS_NAME}>
                <LogComposer authorName={authorName} avatarSrc={LOG_AVATAR_SRC} />
                {entries.length === 0 ? (
                    <LogEmpty />
                ) : (
                    <>
                        <ul aria-label='로그 목록' className={LIST_CLASS_NAME}>
                            {rows}
                            <LogFeedAppendedRows />
                        </ul>
                        <LogFeedEnd />
                    </>
                )}
            </div>
        </LogFeedProvider>
    )
}
