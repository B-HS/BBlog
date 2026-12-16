import Link from 'next/link'
import type { FC } from 'react'
import { Badge } from '@sharpening/shadcn/components/badge'
import { Marker } from '@sharpening/shadcn/components/marker'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { PostListItem } from '@entities/post.schema'
import { formatDate, formatKstIso } from '@lib/format/date'

const CARD_HOVER_TINT_CLASS = 'hover:bg-[color-mix(in_oklab,var(--sp-muted)_35%,var(--sp-card))]'
const CARD_NOTICE_TINT_CLASS = 'bg-[color-mix(in_oklab,var(--sp-muted)_25%,var(--sp-card))]'

type PostCardProps = {
    post: PostListItem
    titleTag?: 'h2' | 'h3'
    className?: string
}

export const PostCard: FC<PostCardProps> = ({ post, titleTag: Title = 'h3', className }) => {
    const isDraft = !post.isPublished
    const isHidden = post.isHide
    const shownAt = post.publishedAt ?? post.updatedAt

    return (
        <li className={cn('flex min-w-0', className)}>
            <article
                data-slot='post-card'
                data-notice={post.isNotice}
                data-draft={isDraft}
                data-hidden={isHidden}
                className={cn(
                    'flex min-w-0 flex-1 flex-col justify-between rounded-none bg-card p-0 transition-colors duration-150 ease-standard',
                    CARD_HOVER_TINT_CLASS,
                    post.isNotice && CARD_NOTICE_TINT_CLASS,
                    isHidden && '*:opacity-50',
                )}>
                <Link
                    href={`/article/${post.postId}`}
                    className='flex flex-1 flex-col gap-2 p-4 outline-none focus-visible:opacity-100 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring'>
                    <header className='flex items-center justify-between gap-2'>
                        <div className='flex min-w-0 items-center gap-2'>
                            {post.categoryName ? (
                                <Badge variant={post.isNotice ? 'signal' : 'secondary'} className='min-w-0'>
                                    <span className='truncate'>{post.categoryName}</span>
                                </Badge>
                            ) : null}
                            {post.isNotice ? <Marker tone='signal' label='NOTICE' className='shrink-0' /> : null}
                            {isDraft ? (
                                <Badge variant='warning' className='shrink-0'>
                                    초안
                                </Badge>
                            ) : null}
                            {isHidden ? (
                                <Badge variant='outline' className='shrink-0'>
                                    숨김
                                </Badge>
                            ) : null}
                        </div>
                        <div className='flex shrink-0 items-center gap-2 text-2xs text-muted-foreground'>
                            <span>
                                <span className='font-mono tabular-nums'>{post.readingMinutes}</span>분
                            </span>
                            <time dateTime={formatKstIso(shownAt)} className='font-mono tabular-nums'>
                                {formatDate(shownAt)}
                            </time>
                        </div>
                    </header>
                    <Title className='line-clamp-2 text-sm leading-snug font-semibold text-foreground'>{post.title}</Title>
                    {post.excerpt ? <p className='line-clamp-2 text-xs leading-relaxed text-muted-foreground'>{post.excerpt}</p> : null}
                </Link>
                {post.tags.length > 0 ? (
                    <footer className='flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-border bg-muted/20 px-4 py-2'>
                        {post.tags.map((tag) => (
                            <Link
                                key={tag.tagId}
                                href={`/article?tagIds=${tag.tagId}`}
                                className='font-mono text-3xs text-muted-foreground transition-colors hover:text-foreground'>
                                #{tag.tag}
                            </Link>
                        ))}
                    </footer>
                ) : null}
            </article>
        </li>
    )
}
