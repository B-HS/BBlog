import type { ComponentProps, FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { LineClipFrame } from '@lib/layout/line-clip-frame'

type LinkRowListProps = ComponentProps<'ul'>

export const LinkRowList: FC<LinkRowListProps> = ({ className, ...props }) => (
    <LineClipFrame>
        <ul data-slot='link-row-list' className={cn('-mb-px flex flex-col bg-card', className)} {...props} />
    </LineClipFrame>
)
