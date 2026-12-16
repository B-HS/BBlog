import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import type { ArticleListQuery } from '@features/article-list/article-list-query.type'
import { buildArticleListHref } from '@features/article-list/build-article-list-href'

export const useArticleListNavigation = (query: ArticleListQuery) => {
    const [isPending, startTransition] = useTransition()

    const router = useRouter()

    const navigate = (next: Partial<ArticleListQuery>) =>
        startTransition(() => router.push(buildArticleListHref({ ...query, ...next, page: 1 }), { scroll: false }))

    return { isPending, navigate }
}
