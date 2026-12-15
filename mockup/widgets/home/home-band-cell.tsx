import type { FC, ReactNode } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { HOME_COLUMN_CLASS, type HomeColumn } from '@widgets/home/home-layout.constant'

type HomeBandCellProps = {
    column: HomeColumn
    className?: string
    children: ReactNode
}

export const HomeBandCell: FC<HomeBandCellProps> = ({ column, className, children }) => (
    <div data-slot='home-band-cell' className={cn('flex min-w-0 flex-col bg-background', HOME_COLUMN_CLASS[column])}>
        <div className={cn('flex min-w-0 flex-col bg-card xl:border-b xl:border-border', className)}>{children}</div>
    </div>
)
