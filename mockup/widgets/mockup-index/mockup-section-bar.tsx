import type { FC, ReactNode } from 'react'
import { Typography } from '@sharpening/shadcn/components/typography'

type MockupSectionBarProps = { eyebrow: string; title: string; count?: number; end?: ReactNode }

export const MockupSectionBar: FC<MockupSectionBarProps> = ({ eyebrow, title, count, end }) => (
    <div data-slot='section-bar' className='flex h-9 items-stretch justify-between gap-3 border-b border-border bg-card'>
        <div className='flex min-w-0 items-center gap-2.5 ps-3.5'>
            <Typography variant='eyebrow' className='shrink-0 font-mono'>
                {eyebrow}
            </Typography>
            <h2 className='truncate text-xs font-semibold'>{title}</h2>
            {count === undefined ? null : <span className='shrink-0 font-mono text-2xs text-muted-foreground tabular-nums'>{count}</span>}
        </div>
        {end ? (
            <div className='hidden min-w-0 flex-1 items-center justify-end pe-3.5 text-2xs text-muted-foreground sm:flex'>
                <span className='truncate'>{end}</span>
            </div>
        ) : null}
    </div>
)
