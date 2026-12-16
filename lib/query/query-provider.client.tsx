'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type FC, type PropsWithChildren } from 'react'

const QUERY_STALE_TIME_MS = 60_000

export const QueryProvider: FC<PropsWithChildren> = ({ children }) => {
    const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: QUERY_STALE_TIME_MS } } }))

    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
