import type { FC, ReactNode } from 'react'
import { Typography } from '@sharpening/shadcn/components/typography'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { PostDetail } from '@entities/post.schema'
import { formatDate, formatKstIso } from '@lib/format/date'
import { SITE_TRACK } from '@lib/layout/site-track.constant'
import { formatUpdatedDate } from '@widgets/post-head/format-updated-date'
import { PostTagList } from '@widgets/post-head/post-tag-list'

type PostDetailFactsProps = {
    post: Pick<PostDetail, 'publishedAt' | 'updatedAt' | 'tags'> & Partial<Pick<PostDetail, 'readingMinutes' | 'commentCount'>>
    commentCountValue?: ReactNode
    className?: string
}

const VALUE_CLASS_NAME = 'font-mono tabular-nums'
const FACT_TRACK_CLASS_NAME = [SITE_TRACK.RAIL, SITE_TRACK.NAV_CELL] as const

export const PostDetailFacts: FC<PostDetailFactsProps> = ({ post, commentCountValue, className }) => {
    const writtenAt = post.publishedAt ?? post.updatedAt
    const updatedDate = formatUpdatedDate(post.publishedAt, post.updatedAt)
    const facts = [
        {
            label: 'WRITTEN',
            isShown: true,
            value: (
                <time dateTime={formatKstIso(writtenAt)} className={VALUE_CLASS_NAME}>
                    {formatDate(writtenAt)}
                </time>
            ),
        },
        {
            label: 'UPDATED',
            isShown: Boolean(updatedDate),
            value: (
                <time dateTime={formatKstIso(post.updatedAt)} className={VALUE_CLASS_NAME}>
                    {updatedDate}
                </time>
            ),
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
            value: commentCountValue ?? (
                <span className={cn(VALUE_CLASS_NAME, post.commentCount === 0 && 'text-muted-foreground')}>{post.commentCount}</span>
            ),
        },
        {
            label: 'TAGS',
            isShown: post.tags.length > 0,
            value: <PostTagList tags={post.tags} />,
        },
    ].filter((fact) => fact.isShown)

    return (
        <dl data-slot='post-detail-facts' className={cn('min-w-0 items-stretch bg-card', className)}>
            {facts.map((fact, index) => {
                const isLast = index === facts.length - 1

                return (
                    <div
                        key={fact.label}
                        data-fact={fact.label.toLowerCase()}
                        className={cn(
                            'flex min-w-0 flex-col gap-2.5 px-6 py-4',
                            isLast ? 'flex-1' : 'shrink-0 border-e border-border',
                            !isLast && (FACT_TRACK_CLASS_NAME[index] ?? SITE_TRACK.NAV_CELL),
                        )}>
                        <Typography variant='eyebrow' className='font-mono' asChild>
                            <dt>{fact.label}</dt>
                        </Typography>
                        <dd className='text-xs leading-normal font-semibold text-foreground'>{fact.value}</dd>
                    </div>
                )
            })}
        </dl>
    )
}
