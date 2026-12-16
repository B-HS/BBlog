'use client'

import type { FC } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Search } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@sharpening/shadcn/components/button'
import { Input } from '@sharpening/shadcn/components/input'
import { InputGroup, InputGroupAddon } from '@sharpening/shadcn/components/input-group'
import { cn } from '@sharpening/shadcn/lib/cn'
import {
    ARTICLE_KEYWORD_MAX_LENGTH,
    ARTICLE_LIST_PARAM,
    ARTICLE_LIST_PATH,
    ARTICLE_NOTICE_PARAM_VALUE,
    ARTICLE_SEARCH_PLACEHOLDER,
} from '@features/article-list/article-list.constant'
import type { ArticleListQuery } from '@features/article-list/article-list-query.type'
import { useArticleListNavigation } from '@features/article-list/use-article-list-navigation'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

const searchSchema = z.object({ keyword: z.string().trim().max(ARTICLE_KEYWORD_MAX_LENGTH) })

type SearchFormInput = z.input<typeof searchSchema>
type SearchFormOutput = z.output<typeof searchSchema>

const KEYWORD_INPUT_PROPS = {
    'type': 'text',
    'inputMode': 'search',
    'enterKeyHint': 'search',
    'autoComplete': 'off',
    'maxLength': ARTICLE_KEYWORD_MAX_LENGTH,
    'placeholder': ARTICLE_SEARCH_PLACEHOLDER,
    'aria-label': '글 검색어',
} as const

type ArticleSearchFormProps = {
    query: ArticleListQuery
    layout: 'inline' | 'bar'
    className?: string
}

export const ArticleSearchForm: FC<ArticleSearchFormProps> = ({ query, layout, className }) => {
    const { isPending, navigate } = useArticleListNavigation(query)
    const { register, handleSubmit } = useForm<SearchFormInput, unknown, SearchFormOutput>({
        resolver: zodResolver(searchSchema),
        defaultValues: { keyword: query.keyword ?? '' },
    })

    const handleSearch = handleSubmit((values) => navigate({ keyword: values.keyword === '' ? undefined : values.keyword }))
    const keptFields = [
        { name: ARTICLE_LIST_PARAM.CATEGORY, value: query.categoryId === undefined ? undefined : String(query.categoryId) },
        { name: ARTICLE_LIST_PARAM.TAGS, value: query.tagIds.length > 0 ? query.tagIds.join(',') : undefined },
        { name: ARTICLE_LIST_PARAM.NOTICE, value: query.isNoticeOnly ? ARTICLE_NOTICE_PARAM_VALUE : undefined },
        { name: ARTICLE_LIST_PARAM.STATUS, value: query.status },
    ].flatMap((field) => (field.value === undefined ? [] : [<input key={field.name} type='hidden' name={field.name} value={field.value} />]))

    if (layout === 'bar') {
        return (
            <form
                role='search'
                aria-label='글 검색'
                aria-busy={isPending || undefined}
                action={ARTICLE_LIST_PATH}
                data-slot='article-search-bar'
                onSubmit={handleSearch}
                className={cn('flex h-9 items-stretch border-b border-border bg-card transition-colors focus-within:border-ring', className)}>
                {keptFields}
                <label className='flex min-w-0 flex-1 items-center gap-2.5 px-3.5 text-muted-foreground [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                    <Search aria-hidden='true' />
                    <input
                        {...register('keyword')}
                        {...KEYWORD_INPUT_PROPS}
                        className='h-full min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground'
                    />
                </label>
                <Button type='submit' variant='ghost' size='bar-sm' className={cn('border-s border-border', SITE_TRACK.LINK)}>
                    검색
                </Button>
            </form>
        )
    }

    return (
        <form
            role='search'
            aria-label='글 검색'
            aria-busy={isPending || undefined}
            action={ARTICLE_LIST_PATH}
            onSubmit={handleSearch}
            className={cn('flex min-w-0 flex-1 items-center gap-1.5', className)}>
            {keptFields}
            <InputGroup className='min-w-0 flex-1'>
                <InputGroupAddon>
                    <Search aria-hidden='true' />
                </InputGroupAddon>
                <Input {...register('keyword')} {...KEYWORD_INPUT_PROPS} />
            </InputGroup>
            <Button type='submit' variant='outline' className='shrink-0'>
                검색
            </Button>
        </form>
    )
}
