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
import { ARTICLE_LIST_STATUSES, ARTICLE_STATUS_LABEL } from '@features/article-list/article-list.constant'
import type { ArticleListQuery } from '@features/article-list/article-list-query.type'
import { useArticleListNavigation } from '@features/article-list/use-article-list-navigation'
import { CountText } from '@features/state/count-text'

const ALL_STATUS = 'all'
const STATUS_OPTIONS = [ALL_STATUS, ...ARTICLE_LIST_STATUSES] as const
const STATUS_OPTION_LABEL = { [ALL_STATUS]: '전체', ...ARTICLE_STATUS_LABEL } as const

type StatusOption = (typeof STATUS_OPTIONS)[number]

type ArticleStatusMenuProps = {
    query: ArticleListQuery
    counts: Record<StatusOption, number>
}

export const ArticleStatusMenu: FC<ArticleStatusMenuProps> = ({ query, counts }) => {
    const current = query.status ?? ALL_STATUS
    const currentLabel = STATUS_OPTION_LABEL[current]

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
                    {STATUS_OPTIONS.map((status) => (
                        <DropdownMenuRadioItem key={status} value={status} data-status={status}>
                            <span>{STATUS_OPTION_LABEL[status]}</span>
                            <CountText value={counts[status]} unit='편' className='ms-auto' />
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
