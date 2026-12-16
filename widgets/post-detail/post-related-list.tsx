import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { cn } from '@sharpening/shadcn/lib/cn'
import { getPostList } from '@entities/post'
import type { PostDetail } from '@entities/post.schema'
import { HyphenSafeTitle } from '@features/post-detail/hyphen-safe-title'
import { formatDate, formatKstIso } from '@lib/format/date'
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
    if (post.categoryId === null || !post.categoryName) return null

    const { data, pagination } = await getPostList({ categoryId: post.categoryId, limit: RELATED_FETCH_LIMIT })
    const related = data.filter((item) => item.postId !== post.postId).slice(0, RELATED_SHOWN_LIMIT)
    if (related.length === 0) return null

    return (
        <section data-slot='post-related' aria-labelledby={RELATED_TITLE_ID} className={cn('flex min-w-0 flex-col bg-card', className)}>
            <SectionBar eyebrow='MORE IN' title={post.categoryName} titleId={RELATED_TITLE_ID} count={pagination.total} countUnit='편' />
            <LinkRowList>
                {related.map((item) => (
                    <LinkRow
                        key={item.postId}
                        href={`/article/${item.postId}`}
                        title={<HyphenSafeTitle title={item.title} />}
                        isTitleMultiline
                        description={
                            <>
                                <time dateTime={formatKstIso(item.publishedAt ?? item.updatedAt)} className='font-mono tabular-nums'>
                                    {formatDate(item.publishedAt ?? item.updatedAt)}
                                </time>
                                <span aria-hidden='true'> · </span>
                                <span className='font-mono tabular-nums'>{item.readingMinutes}</span>분
                            </>
                        }
                    />
                ))}
            </LinkRowList>
            <Button
                asChild
                variant='ghost'
                size='bar-sm'
                className='h-9 justify-between border-t border-border px-3.5 text-muted-foreground hover:text-foreground'>
                <Link href={`/article?categoryId=${post.categoryId}`}>
                    <span className='min-w-0 truncate'>{post.categoryName} 글 모두 보기</span>
                    <ArrowRight aria-hidden='true' className='size-3' />
                </Link>
            </Button>
        </section>
    )
}
