import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { LOG_FEED_CELL_TEXT_CLASS_NAME } from '@features/log/log-feed-bar.constant'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

type LogFeedCountProps = {
    shownCount: number
    totalCount: number
}

export const LogFeedCount: FC<LogFeedCountProps> = ({ shownCount, totalCount }) => (
    <span
        data-slot='log-feed-count'
        className={cn(LOG_FEED_CELL_TEXT_CLASS_NAME, 'shrink-0 border-e border-border font-mono tabular-nums', SITE_TRACK.RAIL)}>
        <span className='text-foreground'>{shownCount}</span>
        <span>/ {totalCount}</span>
    </span>
)
