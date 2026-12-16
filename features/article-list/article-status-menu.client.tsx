'use client'

import type { FC } from 'react'
import { ListFilter } from 'lucide-react'
import { Button } from '@sharpening/shadcn/components/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '@sharpening/shadcn/components/dropdown-menu'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { AdminPostCounts } from '@entities/post-admin.schema'
import { ARTICLE_LIST_STATUSES, ARTICLE_STATUS_LABEL, ARTICLE_UNFILTERED_STATUS } from '@features/article-list/article-list.constant'
import type { ArticleListQuery } from '@features/article-list/article-list-query.type'
import { toArticleStatusCounts } from '@features/article-list/to-article-status-counts'
import { useArticleListNavigation } from '@features/article-list/use-article-list-navigation'
import { CountText } from '@features/state/count-text'

type ArticleStatusMenuProps = {
    query: ArticleListQuery
    counts?: AdminPostCounts
}

export const ArticleStatusMenu: FC<ArticleStatusMenuProps> = ({ query, counts }) => {
    const current = query.status ?? ARTICLE_UNFILTERED_STATUS
    const currentLabel = ARTICLE_STATUS_LABEL[current]
    const statusCounts = counts ? toArticleStatusCounts(counts) : undefined

    const { isPending, navigate } = useArticleListNavigation(query)

    const handleValueChange = (value: string) => navigate({ status: ARTICLE_LIST_STATUSES.find((item) => item === value) })

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type='button'
                    variant='ghost'
                    size='bar-sm'
                    aria-label={`공개 상태로 좁히기, 현재 ${currentLabel}`}
                    aria-busy={isPending || undefined}
                    data-filter='article-status'
                    className={cn(
                        'hover:text-foreground data-[state=open]:bg-muted/60 data-[state=open]:text-foreground',
                        query.status ? 'text-foreground' : 'text-muted-foreground',
                    )}>
                    <ListFilter aria-hidden='true' />
                    <span className='hidden sm:inline'>{currentLabel}</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' data-menu='article-status'>
                <DropdownMenuLabel>공개 상태</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={current} onValueChange={handleValueChange}>
                    {ARTICLE_LIST_STATUSES.map((status) => (
                        <DropdownMenuRadioItem key={status} value={status} data-status={status}>
                            <span>{ARTICLE_STATUS_LABEL[status]}</span>
                            {statusCounts ? (
                                <CountText value={statusCounts[status]} unit='편' className='ms-auto' />
                            ) : (
                                <span aria-hidden='true' className='ms-auto' />
                            )}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
