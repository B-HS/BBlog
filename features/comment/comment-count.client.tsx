'use client'

import { use, type FC } from 'react'
import { CommentCountContext } from '@features/comment/comment-count-context.client'
import { CountText } from '@features/state/count-text'

export const CommentCount: FC = () => {
    const { count } = use(CommentCountContext)

    if (count === undefined) return null

    return <CountText value={count} unit='개' />
}
