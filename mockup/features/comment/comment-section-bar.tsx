import type { FC } from 'react'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { Typography } from '@sharpening/shadcn/components/typography'
import { CountText } from '@features/state/count-text'
import { COMMENT_TITLE_ID } from '@features/comment/comment.constant'

type CommentSectionBarProps = {
    count?: number
    isCounting?: boolean
}

export const CommentSectionBar: FC<CommentSectionBarProps> = ({ count, isCounting = false }) => (
    <div data-slot='section-bar' className='flex h-9 shrink-0 items-stretch border-b border-border bg-card'>
        <div className='flex min-w-0 flex-1 items-center gap-2.5 px-3.5'>
            <Typography asChild variant='eyebrow' className='shrink-0 font-mono'>
                <span>COMMENTS</span>
            </Typography>
            <h2 id={COMMENT_TITLE_ID} className='min-w-0 truncate text-xs leading-normal font-semibold text-foreground'>
                댓글
            </h2>
            {isCounting ? <Skeleton aria-hidden='true' className='h-3 w-4' /> : null}
            {count === undefined ? null : <CountText value={count} unit='개' />}
        </div>
    </div>
)
