'use client'

import { useRouter } from 'next/navigation'
import type { FC } from 'react'
import { Paginator } from '@sharpening/shadcn/components/paginator'
import type { ArticleListQuery } from '@features/article-list/article-list-query.type'
import { buildArticleListHref } from '@features/article-list/build-article-list-href'

type ArticlePaginatorProps = {
    query: ArticleListQuery
    totalPages: number
}

export const ArticlePaginator: FC<ArticlePaginatorProps> = ({ query, totalPages }) => {
    const router = useRouter()

    return (
        <Paginator
            currentPage={query.page}
            totalPages={totalPages}
            variant='flush'
            getHref={(page) => buildArticleListHref({ ...query, page })}
            onPageChange={(page) => router.push(buildArticleListHref({ ...query, page }))}
            className='h-full'
        />
    )
}
