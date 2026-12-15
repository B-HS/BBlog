'use client'

import { useRouter } from 'next/navigation'
import type { FC } from 'react'
import { Paginator } from '@sharpening/shadcn/components/paginator'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { ArticleListQuery } from '@features/article-list/article-list-query.type'
import { buildArticleListHref } from '@features/article-list/build-article-list-href'

type ArticlePaginatorProps = {
    query: ArticleListQuery
    totalPages: number
    className?: string
}

export const ArticlePaginator: FC<ArticlePaginatorProps> = ({ query, totalPages, className }) => {
    const router = useRouter()

    return (
        <Paginator
            currentPage={query.page}
            totalPages={totalPages}
            variant='flush'
            getHref={(page) => buildArticleListHref({ ...query, page })}
            onPageChange={(page) => router.push(buildArticleListHref({ ...query, page }))}
            className={cn('h-full', className)}
        />
    )
}
