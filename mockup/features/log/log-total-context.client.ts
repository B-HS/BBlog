'use client'

import { createContext } from 'react'

export const LogTotalContext = createContext<{ total: number; changeTotal: (delta: number) => void }>({
    total: 0,
    changeTotal: () => undefined,
})
