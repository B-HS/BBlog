'use client'

import { useRouter } from 'next/navigation'
import { useTransition, type FC } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@sharpening/shadcn/components/toggle-group'
import { cn } from '@sharpening/shadcn/lib/cn'
import { ARTICLE_LIST_STATUSES, ARTICLE_STATUS_LABEL, type ArticleListStatus } from '@features/article-list/article-list.constant'
import type { ArticleListQuery } from '@features/article-list/article-list-query.type'
import { buildArticleListHref } from '@features/article-list/build-article-list-href'

type ArticleStatusToggleProps = {
    query: ArticleListQuery
    counts: Record<ArticleListStatus, number>
}

export const ArticleStatusToggle: FC<ArticleStatusToggleProps> = ({ query, counts }) => {
    const [isPending, startTransition] = useTransition()

    const router = useRouter()

    const handleValueChange = (value: string) => {
        const status = ARTICLE_LIST_STATUSES.find((item) => item === value)
        startTransition(() => router.push(buildArticleListHref({ ...query, status, page: 1 }), { scroll: false }))
    }

    return (
        <ToggleGroup
            type='single'
            variant='flush'
            value={query.status ?? ''}
            onValueChange={handleValueChange}
            aria-label='공개 상태로 좁히기'
            aria-busy={isPending || undefined}
            data-filter='article-status'>
            {ARTICLE_LIST_STATUSES.map((status) => (
                <ToggleGroupItem
                    key={status}
                    value={status}
                    data-status={status}
                    aria-label={`${ARTICLE_STATUS_LABEL[status]} ${counts[status]}편`}
                    className='px-3'>
                    {ARTICLE_STATUS_LABEL[status]}
                    <span className={cn('hidden font-mono tabular-nums sm:inline', counts[status] === 0 && 'opacity-50')}>{counts[status]}</span>
                </ToggleGroupItem>
            ))}
        </ToggleGroup>
    )
}
