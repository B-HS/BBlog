'use client'

import { useQuery } from '@tanstack/react-query'
import type { FC } from 'react'
import type { AdminPostCounts } from '@entities/post-admin.schema'
import { adminPostCountsQueryOptions } from '@entities/post.client'
import { ArticleStatusMenu } from '@features/article-list/article-status-menu.client'
import type { ArticleListQuery } from '@features/article-list/article-list-query.type'
import { useViewer } from '@features/state/use-viewer.client'
import { PageBarEndCell } from '@widgets/page-bar/page-bar-end-cell'

type ArticleStatusMenuCellProps = {
    query: ArticleListQuery
    serverCounts?: AdminPostCounts
}

export const ArticleStatusMenuCell: FC<ArticleStatusMenuCellProps> = ({ query, serverCounts }) => {
    const viewer = useViewer()

    const isAdmin = serverCounts !== undefined || viewer.status === 'admin'

    const { data: counts } = useQuery({ ...adminPostCountsQueryOptions(), enabled: isAdmin, initialData: serverCounts })

    if (!isAdmin) return null

    return (
        <PageBarEndCell position='last'>
            <ArticleStatusMenu query={query} counts={counts} />
        </PageBarEndCell>
    )
}
