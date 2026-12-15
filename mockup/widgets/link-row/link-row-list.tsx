import type { ComponentProps, FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'

type LinkRowListProps = ComponentProps<'ul'>

export const LinkRowList: FC<LinkRowListProps> = ({ className, ...props }) => (
    <ul data-slot='link-row-list' className={cn('flex flex-col bg-card', className)} {...props} />
)
