import type { FC, ReactNode } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { PAGE_BAR_END_CELL_TRACK, type PageBarEndPosition } from '@widgets/page-bar/page-bar-end-cell.constant'

type PageBarEndCellProps = {
    position: PageBarEndPosition
    children: ReactNode
}

export const PageBarEndCell: FC<PageBarEndCellProps> = ({ position, children }) => (
    <div
        data-slot='page-bar-end-cell'
        data-position={position}
        className={cn('flex shrink-0 items-stretch border-s border-border *:min-w-0 *:flex-1', PAGE_BAR_END_CELL_TRACK[position])}>
        {children}
    </div>
)
