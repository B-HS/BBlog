import type { FC, ReactNode } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'

type PostProseProps = {
    children: ReactNode
    className?: string
}

export const PostProse: FC<PostProseProps> = ({ children, className }) => (
    <div data-slot='post-prose' className={cn('sp-prose min-w-0 max-w-4xl', className)}>
        {children}
    </div>
)
