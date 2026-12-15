'use client'

import { use, type FC } from 'react'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { CommentCountContext } from '@features/comment/comment-count-context.client'
import { CountText } from '@features/state/count-text'

export const CommentCount: FC = () => {
    const { count, isCounting } = use(CommentCountContext)

    if (isCounting) return <Skeleton aria-hidden='true' className='h-3 w-4' />
    if (count === undefined) return null

    return <CountText value={count} unit='개' />
}
