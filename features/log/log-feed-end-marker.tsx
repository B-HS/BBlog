import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { LOG_FEED_CELL_TEXT_CLASS_NAME } from '@features/log/log-feed-bar.constant'
import { formatDate, formatKstIso } from '@lib/format/date'

type LogFeedEndMarkerProps = {
    oldestCreatedAt: string | null
    hasCompactLabel?: boolean
    className?: string
}

const END_LABEL = '처음 로그까지 모두 봤습니다'
const COMPACT_END_LABEL = '첫 로그'

export const LogFeedEndMarker: FC<LogFeedEndMarkerProps> = ({ oldestCreatedAt, hasCompactLabel = false, className }) => (
    <span className={cn(LOG_FEED_CELL_TEXT_CLASS_NAME, className)}>
        {hasCompactLabel ? (
            <>
                <span className='truncate sm:hidden'>{COMPACT_END_LABEL}</span>
                <span className='hidden truncate sm:inline'>{END_LABEL}</span>
            </>
        ) : (
            <span className='truncate'>{END_LABEL}</span>
        )}
        {oldestCreatedAt ? (
            <>
                <span aria-hidden='true'>·</span>
                <time dateTime={formatKstIso(oldestCreatedAt)} className='shrink-0 font-mono tabular-nums'>
                    {formatDate(oldestCreatedAt)}
                </time>
            </>
        ) : null}
    </span>
)
