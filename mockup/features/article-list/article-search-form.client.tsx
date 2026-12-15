'use client'

import type { FC } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Search } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@sharpening/shadcn/components/button'
import { Input } from '@sharpening/shadcn/components/input'
import { InputGroup, InputGroupAddon } from '@sharpening/shadcn/components/input-group'
import { ARTICLE_KEYWORD_MAX_LENGTH, ARTICLE_SEARCH_PLACEHOLDER } from '@features/article-list/article-list.constant'

const searchSchema = z.object({ keyword: z.string().trim().max(ARTICLE_KEYWORD_MAX_LENGTH) })

type SearchFormInput = z.input<typeof searchSchema>
type SearchFormOutput = z.output<typeof searchSchema>

type ArticleSearchFormProps = {
    keyword: string
    onSearch: (keyword: string) => void
}

export const ArticleSearchForm: FC<ArticleSearchFormProps> = ({ keyword, onSearch }) => {
    const { register, handleSubmit } = useForm<SearchFormInput, unknown, SearchFormOutput>({
        resolver: zodResolver(searchSchema),
        defaultValues: { keyword },
    })

    return (
        <form
            role='search'
            aria-label='글 검색'
            onSubmit={handleSubmit((values) => onSearch(values.keyword))}
            className='flex min-w-0 flex-1 items-center gap-1.5 lg:flex-initial'>
            <InputGroup className='min-w-0 flex-1 lg:w-56 lg:flex-initial'>
                <InputGroupAddon>
                    <Search aria-hidden='true' />
                </InputGroupAddon>
                <Input
                    {...register('keyword')}
                    type='text'
                    inputMode='search'
                    enterKeyHint='search'
                    autoComplete='off'
                    maxLength={ARTICLE_KEYWORD_MAX_LENGTH}
                    placeholder={ARTICLE_SEARCH_PLACEHOLDER}
                    aria-label='글 검색어'
                />
            </InputGroup>
            <Button type='submit' variant='outline' className='shrink-0'>
                검색
            </Button>
        </form>
    )
}
