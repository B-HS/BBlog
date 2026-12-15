import type { FC, ReactNode } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'

type SitePageFrameProps = {
    className?: string
    children: ReactNode
}

export const SitePageFrame: FC<SitePageFrameProps> = ({ className, children }) => (
    <div data-slot='site-page-frame' className='flex flex-1 flex-col overflow-clip'>
        <div className={cn('-mb-px flex flex-1 flex-col', className)}>{children}</div>
    </div>
)
