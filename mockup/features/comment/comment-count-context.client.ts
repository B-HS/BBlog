'use client'

import { createContext } from 'react'

export const CommentCountContext = createContext<{ count: number | undefined; isCounting: boolean; changeCount: (delta: number) => void }>({
    count: undefined,
    isCounting: false,
    changeCount: () => undefined,
})
