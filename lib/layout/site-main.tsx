import type { ComponentProps, FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'

type SiteMainProps = ComponentProps<'main'>

export const SiteMain: FC<SiteMainProps> = ({ className, children, ...props }) => (
    <main {...props} data-slot='site-main' className='flex flex-1 flex-col overflow-y-clip'>
        <div data-slot='site-main-frame' className={cn('-mb-px flex flex-1 flex-col', className)}>
            {children}
        </div>
    </main>
)
