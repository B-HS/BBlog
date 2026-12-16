import Link from 'next/link'
import { Fragment, type FC, type ReactNode } from 'react'
import { Badge, badgeVariants } from '@sharpening/shadcn/components/badge'
import { Marker } from '@sharpening/shadcn/components/marker'
import { Typography } from '@sharpening/shadcn/components/typography'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { PostDetail } from '@entities/post.schema'
import { formatDate, formatKstIso } from '@lib/format/date'
import { formatUpdatedDate } from '@widgets/post-head/format-updated-date'

type PostHeadPost = Pick<PostDetail, 'title' | 'categoryId' | 'categoryName' | 'publishedAt' | 'isNotice' | 'isPublished' | 'isHide'> &
    Partial<Pick<PostDetail, 'updatedAt' | 'excerpt' | 'readingMinutes' | 'commentCount'>>

type PostHeadProps = {
    post: PostHeadPost
    titleTag?: 'h1' | 'h2' | 'h3'
    hasFactsColumn?: boolean
    isExcerptShown?: boolean
    isPreview?: boolean
    commentCountValue?: ReactNode
    className?: string
}

const EMPTY_TITLE_LABEL = '제목을 입력하세요'
const VALUE_CLASS_NAME = 'font-mono text-foreground tabular-nums'
const META_SEPARATOR = '·'

export const PostHead: FC<PostHeadProps> = ({
    post,
    titleTag: TitleTag = 'h1',
    hasFactsColumn = false,
    isExcerptShown = true,
    isPreview = false,
    commentCountValue,
    className,
}) => {
    const writtenAt = post.publishedAt ?? post.updatedAt
    const updatedDate = formatUpdatedDate(post.publishedAt, post.updatedAt)
    const hasBadges = Boolean(post.categoryName) || post.isNotice || !post.isPublished || post.isHide
    const metaItems = [
        {
            key: 'written',
            isShown: writtenAt !== undefined,
            node: writtenAt ? (
                <time dateTime={formatKstIso(writtenAt)} className={VALUE_CLASS_NAME}>
                    {formatDate(writtenAt)}
                </time>
            ) : null,
        },
        {
            key: 'updated',
            isShown: Boolean(updatedDate && post.updatedAt),
            node: post.updatedAt ? (
                <span>
                    수정{' '}
                    <time dateTime={formatKstIso(post.updatedAt)} className={VALUE_CLASS_NAME}>
                        {updatedDate}
                    </time>
                </span>
            ) : null,
        },
        {
            key: 'reading',
            isShown: post.readingMinutes !== undefined,
            node: (
                <span>
                    <span className={VALUE_CLASS_NAME}>{post.readingMinutes}</span>분
                </span>
            ),
        },
        {
            key: 'comments',
            isShown: post.commentCount !== undefined,
            node: (
                <span>
                    댓글{' '}
                    {commentCountValue ?? (
                        <span className={cn(VALUE_CLASS_NAME, post.commentCount === 0 && 'text-muted-foreground')}>{post.commentCount}</span>
                    )}
                </span>
            ),
        },
    ].filter((item) => item.isShown)

    return (
        <header data-slot='post-head' className={cn('flex min-w-0 flex-col gap-4 bg-card p-4 sm:p-6', className)}>
            {hasBadges && (
                <div className='flex flex-wrap items-center gap-x-2.5 gap-y-1.5'>
                    {post.categoryName &&
                        (isPreview ? (
                            <Badge variant='outline'>{post.categoryName}</Badge>
                        ) : (
                            <Link
                                href={`/article?categoryId=${post.categoryId}`}
                                className={cn(badgeVariants({ variant: 'outline' }), 'transition-colors hover:bg-muted/60')}>
                                {post.categoryName}
                            </Link>
                        ))}
                    {post.isNotice && <Marker label='NOTICE' />}
                    {!post.isPublished && <Badge variant='warning'>초안</Badge>}
                    {post.isHide && <Badge variant='outline'>숨김</Badge>}
                </div>
            )}
            <div className='flex flex-col gap-2.5'>
                <Typography variant='display' asChild className={cn(!post.title && 'text-muted-foreground')}>
                    <TitleTag>{post.title || EMPTY_TITLE_LABEL}</TitleTag>
                </Typography>
                {isExcerptShown && post.excerpt ? <p className='text-sm leading-6 text-muted-foreground'>{post.excerpt}</p> : null}
            </div>
            <p className={cn('flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground', hasFactsColumn && 'xl:hidden')}>
                {metaItems.map((item, index) => (
                    <Fragment key={item.key}>
                        {index > 0 ? <span aria-hidden='true'>{META_SEPARATOR}</span> : null}
                        {item.node}
                    </Fragment>
                ))}
            </p>
        </header>
    )
}
