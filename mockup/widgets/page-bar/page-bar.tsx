import type { FC, ReactNode } from 'react'
import { Typography } from '@sharpening/shadcn/components/typography'
import { cn } from '@sharpening/shadcn/lib/cn'
import { CountText } from '@features/state/count-text'

type PageBarProps = {
    eyebrow: string
    title?: string
    titleTag?: 'h1' | 'h2'
    count?: number
    countUnit?: string
    actions?: ReactNode
    className?: string
    children?: ReactNode
}

export const PageBar: FC<PageBarProps> = ({ eyebrow, title, titleTag: TitleTag = 'h1', count, countUnit, actions, className, children }) => (
    <div data-slot='page-bar' className={cn('flex h-sub-bar shrink-0 items-stretch justify-between border-b border-border bg-card', className)}>
        <div className='flex min-w-0 flex-1 items-stretch'>
            <div data-slot='page-bar-eyebrow' className='flex w-36 shrink-0 items-center border-e border-border px-3.5 md:w-rail'>
                <Typography asChild variant='eyebrow' className='truncate font-mono'>
                    <span>{eyebrow}</span>
                </Typography>
            </div>
            <div className='flex min-w-0 flex-1 items-center gap-3 px-3.5'>
                {title ? <TitleTag className='min-w-0 truncate text-xs leading-normal font-semibold text-foreground'>{title}</TitleTag> : null}
                {count === undefined ? null : <CountText value={count} unit={countUnit} />}
                {children}
            </div>
        </div>
        {actions ? <div className='flex shrink-0 items-stretch'>{actions}</div> : null}
    </div>
)
