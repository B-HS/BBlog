import type { FC } from 'react'
import { ScrollbarToc } from '@sharpening/shadcn/components/scrollbar-toc'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { PostDetailResponse } from '@entities/post.type'
import { renderMarkdown } from '@features/markdown/render-markdown'
import { PostTocCollapsible } from '@features/post-detail/post-toc-collapsible.client'
import type { MockState, MockViewer } from '@lib/mock/variant.constant'
import { CommentSection } from '@widgets/comment/comment-section'
import { OwnerCard } from '@widgets/owner/owner-card'
import { PostHead } from '@widgets/post-head/post-head'
import { PostHeadFacts } from '@widgets/post-head/post-head-facts'
import { PostTagList } from '@widgets/post-head/post-tag-list'
import { POST_DETAIL_BAND_CLASS_NAME, POST_DETAIL_BODY_SLOT, POST_DETAIL_SPAN_CLASS_NAME } from '@widgets/post-detail/post-detail-layout.constant'
import { PostDetailPageBar } from '@widgets/post-detail/post-detail-page-bar'
import { PostPager } from '@widgets/post-detail/post-pager'
import { PostRelatedList } from '@widgets/post-detail/post-related-list'
import { PostStatusAlert } from '@widgets/post-detail/post-status-alert'
import { PostProse } from '@widgets/post-prose/post-prose'

type PostDetailViewProps = {
    detail: PostDetailResponse
    viewer: MockViewer
    blockState: MockState
}

const MIN_TOC_ITEM_COUNT = 2

export const PostDetailView: FC<PostDetailViewProps> = ({ detail, viewer, blockState }) => {
    const { post, prev, next } = detail
    const { content, toc } = renderMarkdown(post.description)
    const headPost = { ...post, excerpt: undefined, commentCount: blockState === 'empty' ? 0 : post.commentCount }

    return (
        <>
            <PostDetailPageBar post={post} isAdmin={viewer === 'admin'} />
            <div className='flex flex-1 items-stretch'>
                <div className='flex min-w-0 flex-1 flex-col gap-px bg-border'>
                    <PostStatusAlert post={post} />
                    <div className={POST_DETAIL_BAND_CLASS_NAME}>
                        <PostHead post={headPost} hasFactsColumn className={POST_DETAIL_SPAN_CLASS_NAME.HEAD} />
                        <PostHeadFacts post={headPost} className={cn('hidden xl:flex', POST_DETAIL_SPAN_CLASS_NAME.FACTS)} />
                    </div>
                    {toc.length >= MIN_TOC_ITEM_COUNT ? <PostTocCollapsible items={toc} className='lg:hidden' /> : null}
                    <div className={cn(POST_DETAIL_BAND_CLASS_NAME, 'flex-1')}>
                        <div className={cn('flex min-w-0 flex-col gap-px bg-border', POST_DETAIL_SPAN_CLASS_NAME.BODY)}>
                            <article data-slot={POST_DETAIL_BODY_SLOT} className='min-w-0 flex-1 bg-card p-4 sm:p-6'>
                                <PostProse>{content}</PostProse>
                                {post.tags.length > 0 ? <PostTagList tags={post.tags} className='mt-10 max-w-4xl' /> : null}
                            </article>
                            <PostPager prev={prev} next={next} orientation='horizontal' className='4xl:hidden' />
                        </div>
                        <aside aria-label='작성자와 이어 읽을 글' className={cn('min-w-0 bg-card', POST_DETAIL_SPAN_CLASS_NAME.ASIDE)}>
                            <div data-slot='post-detail-aside' className='flex min-w-0 flex-col xl:sticky xl:top-header'>
                                <OwnerCard />
                                <PostPager prev={prev} next={next} orientation='vertical' className='hidden border-t border-border 4xl:grid' />
                                <PostRelatedList post={post} className='border-t border-border' />
                            </div>
                        </aside>
                        <CommentSection post={post} blockState={blockState} className={POST_DETAIL_SPAN_CLASS_NAME.COMMENTS} />
                    </div>
                </div>
                <div aria-hidden='true' data-slot='scrollbar-toc-rail' className='hidden w-10 shrink-0 border-s border-border bg-sidebar lg:block' />
            </div>
            <ScrollbarToc containerSelector={`[data-slot='${POST_DETAIL_BODY_SLOT}']`} contentKey={post.postId} />
        </>
    )
}
