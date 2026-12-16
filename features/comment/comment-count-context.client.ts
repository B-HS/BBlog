'use client'

import { createContext } from 'react'

export const CommentCountContext = createContext<{ count: number | undefined; changeCount: (delta: number) => void }>({
    count: undefined,
    changeCount: () => undefined,
})
