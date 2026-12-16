'use client'

import { useLinkStatus } from 'next/link'
import type { FC } from 'react'

export const ArticleLinkPending: FC = () => {
    const { pending } = useLinkStatus()

    return <span hidden data-article-link-pending={pending || undefined} />
}
