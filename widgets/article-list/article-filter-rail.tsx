import Link from 'next/link'
import { X } from 'lucide-react'
import type { FC } from 'react'
import { badgeVariants } from '@sharpening/shadcn/components/badge'
import { Button } from '@sharpening/shadcn/components/button'
import { cn } from '@sharpening/shadcn/lib/cn'
import { ARTICLE_TAG_FILTER_MAX } from '@features/article-list/article-list.constant'
import { ArticleLinkPending } from '@features/article-list/article-link-pending.client'
import type { ArticleFilterOption, ArticleListQuery } from '@features/article-list/article-list-query.type'
import { buildArticleListHref } from '@features/article-list/build-article-list-href'
import { CountText } from '@features/state/count-text'
import { SITE_TRACK } from '@lib/layout/site-track.constant'
import { isArticleListIndexable } from '@lib/seo/article-list-metadata'
import { SectionBar } from '@widgets/section-bar/section-bar'

const CATEGORY_TITLE_ID = 'article-rail-category-title'
const TAG_TITLE_ID = 'article-rail-tag-title'
const TAG_MATCH_HINT_MIN = 2

const CATEGORY_ROW_CLASS =
    'flex h-8 items-center gap-2 px-3.5 text-xs leading-none transition-colors outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset'
const CATEGORY_ROW_STATE_CLASS = {
    ACTIVE: 'bg-sidebar-accent font-semibold text-sidebar-accent-foreground',
    IDLE: 'text-sidebar-foreground hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground',
} as const

type ArticleFilterRailProps = {
    query: ArticleListQuery
    categories: readonly ArticleFilterOption[]
    tags: readonly ArticleFilterOption[]
}

export const ArticleFilterRail: FC<ArticleFilterRailProps> = ({ query, categories, tags }) => {
    const base = { ...query, page: 1 }
    const categoryRows = [{ id: undefined, label: '전체', count: undefined }, ...categories]
    const selectedCount = query.tagIds.length
    const isTagLimitReached = selectedCount >= ARTICLE_TAG_FILTER_MAX
    const categoryLinkRel = isArticleListIndexable({ query }) ? undefined : 'nofollow'

    return (
        <aside
            aria-label='글 필터'
            data-slot='article-filter-rail'
            className={cn('hidden shrink-0 flex-col border-e border-border bg-sidebar lg:flex', SITE_TRACK.RAIL)}>
            {categories.length > 0 ? (
                <section aria-labelledby={CATEGORY_TITLE_ID} className='flex flex-col border-b border-border'>
                    <SectionBar eyebrow='CATEGORY' title='카테고리' titleId={CATEGORY_TITLE_ID} count={categories.length} className='bg-sidebar' />
                    <ul className='flex flex-col py-1'>
                        {categoryRows.map((category) => {
                            const isActive = query.categoryId === category.id

                            return (
                                <li key={category.id ?? 'all'}>
                                    <Link
                                        href={buildArticleListHref({ ...base, categoryId: isActive ? undefined : category.id })}
                                        scroll={false}
                                        prefetch={false}
                                        rel={categoryLinkRel}
                                        aria-current={isActive ? 'true' : undefined}
                                        data-slot='article-rail-category'
                                        data-category-id={category.id ?? 'all'}
                                        className={cn(
                                            CATEGORY_ROW_CLASS,
                                            isActive ? CATEGORY_ROW_STATE_CLASS.ACTIVE : CATEGORY_ROW_STATE_CLASS.IDLE,
                                        )}>
                                        <span className='min-w-0 flex-1 truncate'>{category.label}</span>
                                        {category.count === undefined ? null : <CountText value={category.count} />}
                                        <ArticleLinkPending />
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                </section>
            ) : null}
            {tags.length > 0 ? (
                <section aria-labelledby={TAG_TITLE_ID} className='flex flex-col'>
                    <SectionBar
                        eyebrow='TAGS'
                        title='태그'
                        titleId={TAG_TITLE_ID}
                        count={tags.length}
                        className='bg-sidebar'
                        end={
                            selectedCount > 0 ? (
                                <Button
                                    asChild
                                    variant='ghost'
                                    size='bar-sm'
                                    className={cn('border-s border-border text-muted-foreground hover:text-foreground', SITE_TRACK.LINK)}>
                                    <Link
                                        href={buildArticleListHref({ ...base, tagIds: [] })}
                                        scroll={false}
                                        prefetch={false}
                                        rel='nofollow'
                                        aria-label='태그 선택 해제'
                                        data-action='clear-tags'>
                                        <X aria-hidden='true' className='size-3' />
                                        해제
                                        <ArticleLinkPending />
                                    </Link>
                                </Button>
                            ) : undefined
                        }
                    />
                    {selectedCount >= TAG_MATCH_HINT_MIN ? (
                        <p className='border-b border-border px-3.5 py-2 text-2xs leading-normal text-muted-foreground'>
                            선택한 태그 <span className='font-mono text-foreground tabular-nums'>{selectedCount}</span>개를 모두 포함한 글
                        </p>
                    ) : null}
                    <ul aria-label='태그 필터' className='flex flex-wrap gap-1.5 p-3.5'>
                        {tags.map((tag) => {
                            const isSelected = query.tagIds.includes(tag.id)
                            const isDisabled = !isSelected && isTagLimitReached

                            return (
                                <li key={tag.id} className='flex'>
                                    <Link
                                        href={buildArticleListHref({
                                            ...base,
                                            tagIds: isSelected ? query.tagIds.filter((id) => id !== tag.id) : [...query.tagIds, tag.id],
                                        })}
                                        scroll={false}
                                        prefetch={false}
                                        rel='nofollow'
                                        aria-current={isSelected ? 'true' : undefined}
                                        aria-disabled={isDisabled || undefined}
                                        data-slot='article-rail-tag'
                                        data-tag-id={tag.id}
                                        className={cn(
                                            badgeVariants({ variant: isSelected ? 'default' : 'outline' }),
                                            'gap-1.5 font-mono transition-colors outline-none focus-visible:border-ring',
                                            !isSelected && 'hover:bg-muted/60',
                                            isDisabled && 'pointer-events-none opacity-40',
                                        )}>
                                        #{tag.label}
                                        <span className={cn('tabular-nums', isSelected ? 'opacity-70' : 'text-muted-foreground')}>{tag.count}</span>
                                        <ArticleLinkPending />
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                </section>
            ) : null}
        </aside>
    )
}
