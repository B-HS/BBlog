import type { FC, ReactNode } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'

type SectionBarProps = {
    title: string
    count?: number
    children?: ReactNode
    className?: string
}

export const SectionBar: FC<SectionBarProps> = ({ title, count, children, className }) => (
    <div
        data-slot='section-bar'
        className={cn('flex h-9 shrink-0 items-stretch justify-between border-b border-border bg-muted/20 ps-4 pe-0', className)}>
        <div className='flex min-w-0 items-center gap-2'>
            <h2 className='truncate text-xs leading-normal font-semibold text-foreground'>{title}</h2>
            {count !== undefined && <span className='font-mono text-2xs text-muted-foreground tabular-nums'>{count}</span>}
        </div>
        {children && <div className='flex shrink-0 items-stretch border-s border-border'>{children}</div>}
    </div>
)
