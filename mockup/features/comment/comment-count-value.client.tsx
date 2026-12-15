'use client'

import { use, type FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { CommentCountContext } from '@features/comment/comment-count-context.client'

type CommentCountValueProps = { className?: string }

export const CommentCountValue: FC<CommentCountValueProps> = ({ className }) => {
    const { count } = use(CommentCountContext)

    if (count === undefined) return null

    return <span className={cn(className, count === 0 && 'text-muted-foreground')}>{count}</span>
}
