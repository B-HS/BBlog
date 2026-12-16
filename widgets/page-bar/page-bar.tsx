import type { FC, ReactNode } from 'react'
import { Typography } from '@sharpening/shadcn/components/typography'
import { cn } from '@sharpening/shadcn/lib/cn'
import { CountText } from '@features/state/count-text'
import { SITE_TRACK } from '@lib/layout/site-track.constant'
import { PageBarEndCell } from '@widgets/page-bar/page-bar-end-cell'
import { PAGE_BAR_END_POSITIONS } from '@widgets/page-bar/page-bar-end-cell.constant'

type PageBarProps = {
    eyebrow: string
    title?: string
    titleTag?: 'h1' | 'h2'
    count?: ReactNode
    countUnit?: string
    endActions?: readonly [ReactNode, ReactNode?, ReactNode?]
    endSlot?: ReactNode
    className?: string
    children?: ReactNode
}

const hasNode = (node: ReactNode) => node !== null && node !== undefined && node !== false

export const PageBar: FC<PageBarProps> = ({
    eyebrow,
    title,
    titleTag: TitleTag = 'h1',
    count,
    countUnit,
    endActions,
    endSlot,
    className,
    children,
}) => {
    const endCells = (endActions ?? [])
        .filter(hasNode)
        .slice(0, PAGE_BAR_END_POSITIONS.length)
        .map((node, index) => ({ node, position: PAGE_BAR_END_POSITIONS[index] }))
        .toReversed()

    return (
        <div data-slot='page-bar' className={cn('flex h-sub-bar shrink-0 items-stretch justify-between border-b border-border bg-card', className)}>
            <div className='flex min-w-0 flex-1 items-stretch'>
                <div data-slot='page-bar-eyebrow' className={cn('flex shrink-0 items-center border-e border-border px-3.5', SITE_TRACK.RAIL)}>
                    <Typography asChild variant='eyebrow' className='truncate font-mono'>
                        <span>{eyebrow}</span>
                    </Typography>
                </div>
                <div className='flex min-w-0 flex-1 items-center gap-3 px-3.5'>
                    {title ? <TitleTag className='min-w-0 truncate text-xs leading-normal font-semibold text-foreground'>{title}</TitleTag> : null}
                    {typeof count === 'number' ? <CountText value={count} unit={countUnit} /> : count}
                    {children}
                </div>
            </div>
            {endCells.length > 0 || hasNode(endSlot) ? (
                <div data-slot='page-bar-end' className='flex shrink-0 items-stretch'>
                    {endCells.map((cell) => (
                        <PageBarEndCell key={cell.position} position={cell.position}>
                            {cell.node}
                        </PageBarEndCell>
                    ))}
                    {endSlot}
                </div>
            ) : null}
        </div>
    )
}
