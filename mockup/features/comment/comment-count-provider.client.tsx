'use client'

import { useState, type FC, type ReactNode } from 'react'
import { CommentCountContext } from '@features/comment/comment-count-context.client'

type CommentCountProviderProps = {
    initialCount: number | undefined
    isCounting: boolean
    children: ReactNode
}

export const CommentCountProvider: FC<CommentCountProviderProps> = ({ initialCount, isCounting, children }) => {
    const [count, setCount] = useState(initialCount)

    const changeCount = (delta: number) => setCount((previous) => Math.max(0, (previous ?? 0) + delta))

    return <CommentCountContext value={{ count, isCounting, changeCount }}>{children}</CommentCountContext>
}
