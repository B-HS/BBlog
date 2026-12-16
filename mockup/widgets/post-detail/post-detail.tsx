import type { FC } from 'react'
import { ScrollbarToc } from '@sharpening/shadcn/components/scrollbar-toc'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { PostDetailResponse } from '@entities/post.type'
import { CommentCountProvider } from '@features/comment/comment-count-provider.client'
import { CommentCountValue } from '@features/comment/comment-count-value.client'
import { renderMarkdown } from '@features/markdown/render-markdown'
import { PostTocCollapsible } from '@features/post-detail/post-toc-collapsible.client'
import type { MockState, MockViewer } from '@lib/mock/variant.constant'
import { CommentSection } from '@widgets/comment/comment-section'
import { OwnerCard } from '@widgets/owner/owner-card'
import { PostDetailFacts } from '@widgets/post-detail/post-detail-facts'
import {
    POST_DETAIL_AREA_CLASS_NAME,
    POST_DETAIL_ASIDE_CLASS_NAME,
    POST_DETAIL_ASIDE_NAV_CLASS_NAME,
    POST_DETAIL_ASIDE_STICKY_CLASS_NAME,
    POST_DETAIL_BODY_SLOT,
    POST_DETAIL_GRID_CLASS_NAME,
    POST_DETAIL_RAIL_CLASS_NAME,
} from '@widgets/post-detail/post-detail-layout.constant'
import { PostDetailPageBar } from '@widgets/post-detail/post-detail-page-bar'
import { PostPager } from '@widgets/post-detail/post-pager'
import { PostRelatedList } from '@widgets/post-detail/post-related-list'
import { PostStatusAlert } from '@widgets/post-detail/post-status-alert'
import { PostHead } from '@widgets/post-head/post-head'
import { PostTagList } from '@widgets/post-head/post-tag-list'
import { PostProse } from '@widgets/post-prose/post-prose'

type PostDetailViewProps = {
    detail: PostDetailResponse
    viewer: MockViewer
    blockState: MockState
}

const MIN_TOC_ITEM_COUNT = 2
const COUNT_VALUE_CLASS_NAME = 'font-mono text-foreground tabular-nums'

export const PostDetailView: FC<PostDetailViewProps> = ({ detail, viewer, blockState }) => {
    const { post, prev, next } = detail
    const { content, toc } = renderMarkdown(post.description)
    const headPost = { ...post, commentCount: blockState === 'empty' ? 0 : post.commentCount }

    return (
        <CommentCountProvider initialCount={headPost.commentCount} isCounting={blockState === 'loading'}>
            <PostDetailPageBar post={post} isAdmin={viewer === 'admin'} />
            <div className='flex flex-1 items-stretch'>
                <div className='flex min-w-0 flex-1 flex-col gap-px bg-border'>
                    <PostStatusAlert post={post} />
                    <PostHead
                        post={headPost}
                        hasFactsColumn
                        isExcerptShown={false}
                        commentCountValue={<CommentCountValue className={COUNT_VALUE_CLASS_NAME} />}
                    />
                    <PostDetailFacts
                        post={headPost}
                        commentCountValue={<CommentCountValue className={COUNT_VALUE_CLASS_NAME} />}
                        className='hidden xl:flex'
                    />
                    {toc.length >= MIN_TOC_ITEM_COUNT ? <PostTocCollapsible items={toc} className='lg:hidden' /> : null}
                    <div data-slot='post-detail-grid' className={POST_DETAIL_GRID_CLASS_NAME}>
                        <article data-slot={POST_DETAIL_BODY_SLOT} className={cn('min-w-0 bg-card p-4 sm:p-6', POST_DETAIL_AREA_CLASS_NAME.BODY)}>
                            <PostProse>{content}</PostProse>
                            {post.tags.length > 0 ? <PostTagList tags={post.tags} className='mt-10' /> : null}
                        </article>
                        <PostPager prev={prev} next={next} orientation='horizontal' className='lg:hidden' />
                        <aside aria-label='작성자와 이어 읽을 글' className={cn(POST_DETAIL_ASIDE_CLASS_NAME, POST_DETAIL_AREA_CLASS_NAME.ASIDE)}>
                            <div data-slot='post-detail-aside' className={POST_DETAIL_ASIDE_STICKY_CLASS_NAME}>
                                <OwnerCard className='border-border lg:border-b' />
                                <div data-slot='post-detail-aside-nav' className={POST_DETAIL_ASIDE_NAV_CLASS_NAME}>
                                    <PostPager prev={prev} next={next} orientation='vertical' className='hidden lg:grid' />
                                    <PostRelatedList post={post} className='border-t border-border' />
                                </div>
                            </div>
                        </aside>
                        <CommentSection post={post} blockState={blockState} className={POST_DETAIL_AREA_CLASS_NAME.COMMENTS} />
                    </div>
                </div>
                <div aria-hidden='true' data-slot='scrollbar-toc-rail' className={POST_DETAIL_RAIL_CLASS_NAME} />
            </div>
            <ScrollbarToc containerSelector={`[data-slot='${POST_DETAIL_BODY_SLOT}']`} contentKey={post.postId} />
        </CommentCountProvider>
    )
}
