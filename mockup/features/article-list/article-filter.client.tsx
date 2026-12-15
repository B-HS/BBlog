'use client'

import { useEffect, useRef, type FC } from 'react'
import { Toggle } from '@sharpening/shadcn/components/toggle'
import { VirtualScroll } from '@sharpening/shadcn/components/virtual-scroll'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { ArticleFilterOption, ArticleListQuery } from '@features/article-list/article-list-query.type'
import { ArticleSearchForm } from '@features/article-list/article-search-form.client'
import { ArticleTagPicker } from '@features/article-list/article-tag-picker.client'
import { useArticleListNavigation } from '@features/article-list/use-article-list-navigation'

const VIEWPORT_SELECTOR = "[data-slot='virtual-scroll-viewport']"
const ACTIVE_CHIP_SELECTOR = "[aria-pressed='true']"

type ArticleFilterProps = {
    query: ArticleListQuery
    categories: readonly ArticleFilterOption[]
    tags: readonly ArticleFilterOption[]
    className?: string
}

export const ArticleFilter: FC<ArticleFilterProps> = ({ query, categories, tags, className }) => {
    const categoryNavRef = useRef<HTMLElement>(null)

    const categoryChips = [{ id: undefined, label: '전체', count: undefined }, ...categories]

    const { isPending, navigate } = useArticleListNavigation(query)
    useEffect(() => {
        const nav = categoryNavRef.current
        const viewport = nav?.closest<HTMLElement>(VIEWPORT_SELECTOR)
        const activeChip = nav?.querySelector<HTMLElement>(ACTIVE_CHIP_SELECTOR)
        if (!viewport || !activeChip) return

        const viewportRect = viewport.getBoundingClientRect()
        const chipRect = activeChip.getBoundingClientRect()
        const isFullyVisible = chipRect.left >= viewportRect.left && chipRect.right <= viewportRect.right
        if (isFullyVisible) return

        viewport.scrollLeft += chipRect.left - viewportRect.left - (viewportRect.width - chipRect.width) / 2
    }, [query.categoryId])

    return (
        <div data-slot='article-filter' aria-busy={isPending || undefined} className={cn('flex flex-col border-b border-border bg-card', className)}>
            <VirtualScroll orientation='horizontal' alwaysVisible={false} className='min-w-0' viewportClassName='flex h-11 items-center'>
                <nav ref={categoryNavRef} aria-label='카테고리 필터' className='flex w-max items-center gap-1.5 px-3.5'>
                    {categoryChips.map((category) => {
                        const isActive = query.categoryId === category.id

                        return (
                            <Toggle
                                key={category.id ?? 'all'}
                                variant='outline'
                                size='sm'
                                pressed={isActive}
                                onPressedChange={() => navigate({ categoryId: isActive ? undefined : category.id })}
                                data-filter-chip='category'
                                data-category-id={category.id ?? 'all'}
                                className='shrink-0 whitespace-nowrap'>
                                <span>{category.label}</span>
                                {category.count === undefined ? null : (
                                    <span className={cn('font-mono text-3xs tabular-nums', isActive ? 'opacity-70' : 'text-muted-foreground')}>
                                        {category.count}
                                    </span>
                                )}
                            </Toggle>
                        )
                    })}
                </nav>
            </VirtualScroll>
            <div className='flex items-center gap-2 border-t border-border p-2'>
                {tags.length > 0 ? <ArticleTagPicker tags={tags} selectedTagIds={query.tagIds} onChange={(tagIds) => navigate({ tagIds })} /> : null}
                <ArticleSearchForm key={query.keyword ?? ''} query={query} layout='inline' />
            </div>
        </div>
    )
}
