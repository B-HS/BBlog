'use client'

import { useState, type FC, type ReactNode } from 'react'
import { LogTotalContext } from '@features/log/log-total-context.client'

type LogTotalProviderProps = {
    initialTotal: number
    children: ReactNode
}

export const LogTotalProvider: FC<LogTotalProviderProps> = ({ initialTotal, children }) => {
    const [total, setTotal] = useState(initialTotal)

    const changeTotal = (delta: number) => setTotal((previous) => Math.max(0, previous + delta))

    return <LogTotalContext value={{ total, changeTotal }}>{children}</LogTotalContext>
}
