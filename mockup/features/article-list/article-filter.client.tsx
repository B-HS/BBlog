'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useTransition, type FC } from 'react'
import { VirtualScroll } from '@sharpening/shadcn/components/virtual-scroll'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { ArticleFilterOption, ArticleListQuery } from '@features/article-list/article-list-query.type'
import { ArticleSearchForm } from '@features/article-list/article-search-form.client'
import { ArticleTagPicker } from '@features/article-list/article-tag-picker.client'
import { buildArticleListHref } from '@features/article-list/build-article-list-href'

const CATEGORY_CELL_CLASS =
    'inline-flex h-full shrink-0 items-center gap-1.5 border-e border-border px-3 text-xs leading-none font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring'
const CATEGORY_CELL_STATE_CLASS = {
    ACTIVE: 'bg-foreground text-background',
    IDLE: 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
} as const
const VIEWPORT_SELECTOR = "[data-slot='virtual-scroll-viewport']"
const ACTIVE_CELL_SELECTOR = "[aria-pressed='true']"

type ArticleFilterProps = {
    query: ArticleListQuery
    categories: readonly ArticleFilterOption[]
    tags: readonly ArticleFilterOption[]
}

export const ArticleFilter: FC<ArticleFilterProps> = ({ query, categories, tags }) => {
    const categoryNavRef = useRef<HTMLElement>(null)

    const [isPending, startTransition] = useTransition()

    const router = useRouter()

    const navigate = (next: Partial<ArticleListQuery>) =>
        startTransition(() => router.push(buildArticleListHref({ ...query, ...next, page: 1 }), { scroll: false }))

    const categoryCells = [{ id: undefined, label: '전체', count: undefined }, ...categories]

    useEffect(() => {
        const nav = categoryNavRef.current
        const viewport = nav?.closest<HTMLElement>(VIEWPORT_SELECTOR)
        const activeCell = nav?.querySelector<HTMLElement>(ACTIVE_CELL_SELECTOR)
        if (!viewport || !activeCell) return

        const viewportRect = viewport.getBoundingClientRect()
        const cellRect = activeCell.getBoundingClientRect()
        const isFullyVisible = cellRect.left >= viewportRect.left && cellRect.right <= viewportRect.right
        if (isFullyVisible) return

        viewport.scrollLeft += cellRect.left - viewportRect.left - (viewportRect.width - cellRect.width) / 2
    }, [query.categoryId])

    return (
        <div
            data-slot='article-filter'
            aria-busy={isPending || undefined}
            className='flex flex-col border-b border-border bg-card lg:h-sub-bar lg:flex-row lg:items-stretch'>
            <VirtualScroll
                orientation='horizontal'
                alwaysVisible={false}
                className='min-w-0 flex-1'
                viewportClassName='flex h-9 items-stretch lg:h-full'>
                <nav ref={categoryNavRef} aria-label='카테고리 필터' className='flex h-full items-stretch'>
                    {categoryCells.map((category) => {
                        const isActive = query.categoryId === category.id

                        return (
                            <button
                                key={category.id ?? 'all'}
                                type='button'
                                aria-pressed={isActive}
                                data-slot='article-category-cell'
                                data-category-id={category.id ?? 'all'}
                                onClick={() => navigate({ categoryId: isActive ? undefined : category.id })}
                                className={cn(CATEGORY_CELL_CLASS, isActive ? CATEGORY_CELL_STATE_CLASS.ACTIVE : CATEGORY_CELL_STATE_CLASS.IDLE)}>
                                <span>{category.label}</span>
                                {category.count === undefined ? null : (
                                    <span className={cn('font-mono text-3xs tabular-nums', isActive ? 'opacity-70' : 'text-muted-foreground')}>
                                        {category.count}
                                    </span>
                                )}
                            </button>
                        )
                    })}
                </nav>
            </VirtualScroll>
            <div className='flex items-center gap-2 border-t border-border p-2 lg:border-t-0 lg:border-s lg:px-1 lg:py-0'>
                {tags.length > 0 ? <ArticleTagPicker tags={tags} selectedTagIds={query.tagIds} onChange={(tagIds) => navigate({ tagIds })} /> : null}
                <ArticleSearchForm
                    key={query.keyword ?? ''}
                    keyword={query.keyword ?? ''}
                    onSearch={(keyword) => navigate({ keyword: keyword === '' ? undefined : keyword })}
                />
            </div>
        </div>
    )
}
