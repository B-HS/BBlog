import type { FC } from 'react'
import { Typography } from '@sharpening/shadcn/components/typography'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { PostDetail } from '@entities/post.schema'
import { formatDate, formatKstIso } from '@lib/format/date'
import { formatUpdatedDate } from '@widgets/post-head/format-updated-date'
import { PostTagList } from '@widgets/post-head/post-tag-list'

type PostHeadFactsPost = Pick<PostDetail, 'publishedAt' | 'tags'> & Partial<Pick<PostDetail, 'updatedAt' | 'readingMinutes' | 'commentCount'>>

type PostHeadFactsProps = {
    post: PostHeadFactsPost
    isPreview?: boolean
    className?: string
}

const TILE_CLASS_NAME = 'flex min-w-0 flex-col justify-between gap-2.5 bg-card p-3.5 sm:p-4'
const VALUE_CLASS_NAME = 'font-mono tabular-nums'

export const PostHeadFacts: FC<PostHeadFactsProps> = ({ post, isPreview = false, className }) => {
    const writtenAt = post.publishedAt ?? post.updatedAt
    const updatedDate = formatUpdatedDate(post.publishedAt, post.updatedAt)
    const facts = [
        {
            label: 'WRITTEN',
            isShown: writtenAt !== undefined,
            value: writtenAt ? (
                <time dateTime={formatKstIso(writtenAt)} className={VALUE_CLASS_NAME}>
                    {formatDate(writtenAt)}
                </time>
            ) : null,
        },
        {
            label: 'UPDATED',
            isShown: Boolean(updatedDate && post.updatedAt),
            value: post.updatedAt ? (
                <time dateTime={formatKstIso(post.updatedAt)} className={VALUE_CLASS_NAME}>
                    {updatedDate}
                </time>
            ) : null,
        },
        {
            label: 'READING',
            isShown: post.readingMinutes !== undefined,
            value: (
                <>
                    <span className={VALUE_CLASS_NAME}>{post.readingMinutes}</span>분
                </>
            ),
        },
        {
            label: 'COMMENTS',
            isShown: post.commentCount !== undefined,
            value: <span className={cn(VALUE_CLASS_NAME, post.commentCount === 0 && 'text-muted-foreground')}>{post.commentCount}</span>,
        },
    ].filter((fact) => fact.isShown)

    return (
        <dl data-slot='post-head-facts' className={cn('flex min-w-0 flex-wrap content-stretch gap-px bg-border', className)}>
            {facts.map((fact) => (
                <div key={fact.label} className={cn(TILE_CLASS_NAME, 'grow basis-36')}>
                    <Typography variant='eyebrow' className='font-mono' asChild>
                        <dt>{fact.label}</dt>
                    </Typography>
                    <dd className='text-xs font-semibold text-foreground'>{fact.value}</dd>
                </div>
            ))}
            {post.tags.length > 0 && (
                <div className={cn(TILE_CLASS_NAME, 'basis-full')}>
                    <Typography variant='eyebrow' className='font-mono' asChild>
                        <dt>TAGS</dt>
                    </Typography>
                    <dd>
                        <PostTagList tags={post.tags} isPreview={isPreview} />
                    </dd>
                </div>
            )}
        </dl>
    )
}
