import { Badge } from '@sharpening/shadcn/components/badge'
import { Marker } from '@sharpening/shadcn/components/marker'
import { cn } from '@sharpening/shadcn/lib/cn'
import dayjs from 'dayjs'
import Link from 'next/link'
import { FC } from 'react'
import type { getPostList } from '@entities/post'
import { PostTagList } from './post-tag-list'

type PostCardProps = {
    post: Awaited<ReturnType<typeof getPostList>>['data'][number]
}

export const PostCard: FC<PostCardProps> = ({ post }) => {
    const updatedDate = dayjs(post.updatedAt).format('YYYY-MM-DD')
    const tags = post.tags ?? []

    return (
        <article
            data-slot='post-card'
            className={cn(
                'flex flex-col justify-between bg-card transition-colors duration-150 ease-standard hover:bg-[color-mix(in_oklab,var(--sp-muted)_35%,var(--sp-card))]',
                post.isNotice && 'bg-[color-mix(in_oklab,var(--sp-muted)_25%,var(--sp-card))]',
                Boolean(post.isHide) && '*:opacity-50',
            )}>
            <Link
                href={`/article/${post.postId}`}
                prefetch={false}
                className='flex flex-1 flex-col gap-2 p-4 outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring'>
                <header className='flex items-center justify-between gap-2'>
                    <div className='flex min-w-0 items-center gap-2'>
                        <Badge variant={post.isNotice ? 'signal' : 'secondary'}>{post.categoryName}</Badge>
                        {post.isNotice && <Marker tone='signal' label='NOTICE' />}
                    </div>
                    <time dateTime={updatedDate} className='shrink-0 font-mono text-2xs text-muted-foreground tabular-nums'>
                        {updatedDate}
                    </time>
                </header>
                <h3 className='line-clamp-2 text-sm leading-snug font-semibold text-foreground'>
                    {Boolean(post.isHide) && '[Deleted] '}
                    {post.title}
                </h3>
            </Link>
            {tags.length > 0 && (
                <footer className='border-t border-border bg-muted/20 px-4 py-2'>
                    <PostTagList tags={tags} />
                </footer>
            )}
        </article>
    )
}
