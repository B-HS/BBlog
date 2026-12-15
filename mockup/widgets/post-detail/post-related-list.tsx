import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { getPostList } from '@entities/post.mock'
import type { PostDetail } from '@entities/post.type'
import { formatDate } from '@lib/format/date'
import { LinkRow } from '@widgets/link-row/link-row'
import { LinkRowList } from '@widgets/link-row/link-row-list'
import { SectionBar } from '@widgets/section-bar/section-bar'

type PostRelatedListProps = {
    post: Pick<PostDetail, 'postId' | 'categoryId' | 'categoryName'>
    className?: string
}

const RELATED_FETCH_LIMIT = 5
const RELATED_SHOWN_LIMIT = 4
const RELATED_TITLE_ID = 'post-related-title'

export const PostRelatedList: FC<PostRelatedListProps> = async ({ post, className }) => {
    const { data, pagination } = await getPostList({
        categoryId: post.categoryId,
        limit: RELATED_FETCH_LIMIT,
        view: 'summary',
        isPublished: true,
        isHide: false,
    })
    const related = data.filter((item) => item.postId !== post.postId).slice(0, RELATED_SHOWN_LIMIT)
    if (related.length === 0 || !post.categoryName) return null

    return (
        <section data-slot='post-related' aria-labelledby={RELATED_TITLE_ID} className={cn('flex min-w-0 flex-col bg-card', className)}>
            <SectionBar
                eyebrow='MORE IN'
                title={post.categoryName}
                titleId={RELATED_TITLE_ID}
                count={pagination.total}
                countUnit='편'
                action={{ href: `/article?categoryId=${post.categoryId}`, ariaLabel: `${post.categoryName} 글 전체` }}
            />
            <LinkRowList>
                {related.map((item) => (
                    <LinkRow
                        key={item.postId}
                        href={`/article/${item.postId}`}
                        title={item.title}
                        description={
                            <>
                                <time dateTime={item.createdAt} className='font-mono tabular-nums'>
                                    {formatDate(item.createdAt)}
                                </time>
                                <span aria-hidden='true'> · </span>
                                <span className='font-mono tabular-nums'>{item.readingMinutes}</span>분
                            </>
                        }
                    />
                ))}
            </LinkRowList>
        </section>
    )
}
