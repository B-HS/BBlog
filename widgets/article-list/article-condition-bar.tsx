import Link from 'next/link'
import { RotateCcw, X } from 'lucide-react'
import type { FC } from 'react'
import { Badge } from '@sharpening/shadcn/components/badge'
import { Button } from '@sharpening/shadcn/components/button'
import { Typography } from '@sharpening/shadcn/components/typography'
import { cn } from '@sharpening/shadcn/lib/cn'
import { ArticleLinkPending } from '@features/article-list/article-link-pending.client'
import type { ArticleFilterOption, ArticleListQuery } from '@features/article-list/article-list-query.type'
import { buildArticleListHref } from '@features/article-list/build-article-list-href'
import { buildArticleListResetHref } from '@features/article-list/build-article-list-reset-href'
import { CountText } from '@features/state/count-text'
import { COARSE_POINTER_TOUCH_TARGET } from '@lib/layout/touch-target.constant'

type ConditionItem = { id: string; label: string; name: string; isMono: boolean; removeHref: string }

type ArticleConditionBarProps = {
    query: ArticleListQuery
    categories: readonly ArticleFilterOption[]
    tags: readonly ArticleFilterOption[]
    total: number
}

export const ArticleConditionBar: FC<ArticleConditionBarProps> = ({ query, categories, tags, total }) => {
    const base = { ...query, page: 1 }
    const category = categories.find((item) => item.id === query.categoryId)
    const items: ConditionItem[] = [
        ...(category
            ? [
                  {
                      id: 'category',
                      label: category.label,
                      name: `카테고리 ${category.label}`,
                      isMono: false,
                      removeHref: buildArticleListHref({ ...base, categoryId: undefined }),
                  },
              ]
            : []),
        ...query.tagIds.flatMap((tagId) => {
            const tag = tags.find((item) => item.id === tagId)
            if (!tag) return []

            return [
                {
                    id: `tag-${tagId}`,
                    label: `#${tag.label}`,
                    name: `태그 ${tag.label}`,
                    isMono: true,
                    removeHref: buildArticleListHref({ ...base, tagIds: query.tagIds.filter((id) => id !== tagId) }),
                },
            ]
        }),
        ...(query.keyword
            ? [
                  {
                      id: 'keyword',
                      label: `"${query.keyword}"`,
                      name: `검색어 ${query.keyword}`,
                      isMono: false,
                      removeHref: buildArticleListHref({ ...base, keyword: undefined }),
                  },
              ]
            : []),
        ...(query.isNoticeOnly
            ? [{ id: 'notice', label: '공지만', name: '공지만', isMono: false, removeHref: buildArticleListHref({ ...base, isNoticeOnly: false }) }]
            : []),
    ]

    if (items.length === 0) return null

    return (
        <div data-slot='article-condition-bar' className='border-b border-border bg-card'>
            <div className='flex flex-wrap items-center gap-x-3 gap-y-2 bg-muted/20 px-3.5 py-2 pointer-coarse:gap-y-6'>
                <Typography asChild variant='eyebrow' className='font-mono'>
                    <span>FILTER</span>
                </Typography>
                <ul
                    aria-label='적용한 조건'
                    className='order-last flex min-w-0 basis-full flex-wrap items-center gap-1.5 pointer-coarse:gap-x-5 pointer-coarse:gap-y-6 sm:order-none sm:flex-1 sm:basis-auto'>
                    {items.map((item) => (
                        <li key={item.id} className='flex min-w-0'>
                            <Badge variant='secondary' className='min-w-0 gap-1 pe-1'>
                                <span className={cn('truncate', item.isMono && 'font-mono')}>{item.label}</span>
                                <Link
                                    href={item.removeHref}
                                    scroll={false}
                                    prefetch={false}
                                    rel='nofollow'
                                    aria-label={`${item.name} 조건 빼기`}
                                    data-slot='article-condition-remove'
                                    className={cn(
                                        'relative inline-flex size-3.5 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-foreground',
                                        COARSE_POINTER_TOUCH_TARGET,
                                    )}>
                                    <X aria-hidden='true' className='size-2.5' />
                                    <ArticleLinkPending />
                                </Link>
                            </Badge>
                        </li>
                    ))}
                </ul>
                <div className='ms-auto flex shrink-0 items-center gap-2'>
                    <p className='text-2xs leading-none whitespace-nowrap text-muted-foreground'>
                        결과 <CountText value={total} unit='편' />
                    </p>
                    <Button
                        asChild
                        variant='ghost'
                        size='xs'
                        className={cn('relative text-muted-foreground hover:text-foreground', COARSE_POINTER_TOUCH_TARGET)}>
                        <Link
                            href={buildArticleListResetHref(query.status)}
                            scroll={false}
                            prefetch={false}
                            rel='nofollow'
                            data-action='reset-filter'>
                            <RotateCcw aria-hidden='true' />
                            초기화
                            <ArticleLinkPending />
                        </Link>
                    </Button>
                </div>
            </div>
        </div>
    )
}
