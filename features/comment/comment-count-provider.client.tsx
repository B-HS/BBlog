'use client'

import { useState, type FC, type ReactNode } from 'react'
import { CommentCountContext } from '@features/comment/comment-count-context.client'

type CommentCountProviderProps = {
    initialCount: number
    children: ReactNode
}

export const CommentCountProvider: FC<CommentCountProviderProps> = ({ initialCount, children }) => {
    const [count, setCount] = useState(initialCount)

    const changeCount = (delta: number) => setCount((previous) => Math.max(0, previous + delta))

    return <CommentCountContext value={{ count, changeCount }}>{children}</CommentCountContext>
}
