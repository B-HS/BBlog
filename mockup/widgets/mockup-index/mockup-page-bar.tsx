import type { FC } from 'react'
import { Typography } from '@sharpening/shadcn/components/typography'
import { formatDate } from '@lib/format/date'
import { MOCK_TODAY } from '@lib/constants'

type MockupPageBarProps = { count: number }

export const MockupPageBar: FC<MockupPageBarProps> = ({ count }) => (
    <div data-slot='page-bar' className='flex h-sub-bar items-stretch justify-between border-b border-border bg-card'>
        <div className='flex w-36 shrink-0 items-center border-e border-border px-3.5 md:w-rail'>
            <Typography variant='eyebrow' className='font-mono'>
                MOCKUP
            </Typography>
        </div>
        <div className='flex min-w-0 flex-1 items-center gap-3 px-3.5'>
            <h1 className='truncate text-xs font-semibold'>시안 목차</h1>
            <span className='shrink-0 font-mono text-2xs text-muted-foreground tabular-nums'>{count} URL</span>
        </div>
        <div className='hidden shrink-0 items-center gap-1.5 border-s border-border px-3.5 text-2xs text-muted-foreground sm:flex'>
            <span>기준일</span>
            <span className='font-mono tabular-nums'>{formatDate(MOCK_TODAY)}</span>
        </div>
    </div>
)
