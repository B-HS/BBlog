import Link from 'next/link'
import type { FC } from 'react'
import { Badge } from '@sharpening/shadcn/components/badge'
import { Marker } from '@sharpening/shadcn/components/marker'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { PostListItem } from '@entities/post.type'
import { formatDate } from '@lib/format/date'
import { LEDGER_CELL_CLASS, LEDGER_ROW_GRID_CLASS, LEDGER_ROW_TINT_CLASS } from '@widgets/article-list/article-ledger.constant'

type ArticleLedgerRowProps = {
    post: PostListItem
}

export const ArticleLedgerRow: FC<ArticleLedgerRowProps> = ({ post }) => {
    const isDraft = !post.isPublished
    const isHidden = post.isHide

    return (
        <li
            data-slot='article-ledger-row'
            data-notice={post.isNotice}
            data-draft={isDraft}
            data-hidden={isHidden}
            className={cn(
                'relative border-b border-border bg-card transition-colors duration-150 ease-standard',
                LEDGER_ROW_TINT_CLASS.HOVER,
                post.isNotice && LEDGER_ROW_TINT_CLASS.NOTICE,
            )}>
            <div className={cn(LEDGER_ROW_GRID_CLASS, isHidden && '*:opacity-50')}>
                <time dateTime={post.createdAt} className={cn('font-mono text-2xs text-muted-foreground tabular-nums', LEDGER_CELL_CLASS.DATE)}>
                    {formatDate(post.createdAt)}
                </time>
                {post.categoryName ? (
                    <span className={cn('truncate text-2xs text-muted-foreground md:text-xs', LEDGER_CELL_CLASS.CATEGORY)}>{post.categoryName}</span>
                ) : null}
                <h2 className={cn('flex min-w-0 items-baseline gap-2 text-sm leading-snug font-semibold text-foreground', LEDGER_CELL_CLASS.TITLE)}>
                    {post.isNotice ? <Marker tone='signal' label='NOTICE' className='shrink-0 self-center' /> : null}
                    {isDraft ? (
                        <Badge variant='warning' className='shrink-0 self-center'>
                            초안
                        </Badge>
                    ) : null}
                    {isHidden ? (
                        <Badge variant='outline' className='shrink-0 self-center'>
                            숨김
                        </Badge>
                    ) : null}
                    <Link
                        href={`/article/${post.postId}`}
                        className='min-w-0 outline-none after:absolute after:inset-0 focus-visible:after:ring-1 focus-visible:after:ring-ring focus-visible:after:ring-inset max-md:line-clamp-2 md:truncate'>
                        {post.title}
                    </Link>
                </h2>
                {post.excerpt ? (
                    <p className={cn('line-clamp-2 text-xs leading-relaxed text-muted-foreground', LEDGER_CELL_CLASS.EXCERPT)}>{post.excerpt}</p>
                ) : null}
                {post.tags.length > 0 ? (
                    <ul aria-label='태그' className={cn('relative z-10 flex flex-wrap gap-x-2.5 gap-y-1', LEDGER_CELL_CLASS.TAGS)}>
                        {post.tags.map((tag) => (
                            <li key={tag.tagId} className='flex'>
                                <Link
                                    href={`/article?tagIds=${tag.tagId}`}
                                    className='font-mono text-3xs text-muted-foreground transition-colors hover:text-foreground'>
                                    #{tag.tag}
                                </Link>
                            </li>
                        ))}
                    </ul>
                ) : null}
                <span className={cn('text-2xs whitespace-nowrap text-muted-foreground', LEDGER_CELL_CLASS.READING)}>
                    <span className='font-mono text-foreground tabular-nums'>{post.readingMinutes}</span>분
                </span>
            </div>
        </li>
    )
}
