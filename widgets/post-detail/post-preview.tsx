import type { FC } from 'react'
import { ScrollbarToc } from '@sharpening/shadcn/components/scrollbar-toc'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { CategoryItem } from '@entities/category.schema'
import type { PostEditorResponse } from '@entities/post-admin.schema'
import type { TagItem } from '@entities/tag.schema'
import { renderMarkdown } from '@features/markdown/render-markdown'
import { PostAdminMenu } from '@features/post-detail/post-admin-menu.client'
import { PostEditLink } from '@features/post-detail/post-edit-link'
import { PostTocCollapsible } from '@features/post-detail/post-toc-collapsible.client'
import { selectPostPreviewKind } from '@features/post-detail/select-post-preview-kind'
import { OwnerCard } from '@widgets/owner/owner-card'
import { PageBar } from '@widgets/page-bar/page-bar'
import { PageBarTrail } from '@widgets/page-bar/page-bar-trail'
import { PostDetailFacts } from '@widgets/post-detail/post-detail-facts'
import {
    POST_DETAIL_ASIDE_CLASS_NAME,
    POST_DETAIL_BODY_SLOT,
    POST_DETAIL_RAIL_CLASS_NAME,
    POST_PREVIEW_AREA_CLASS_NAME,
    POST_PREVIEW_ASIDE_STICKY_CLASS_NAME,
    POST_PREVIEW_GRID_CLASS_NAME,
} from '@widgets/post-detail/post-detail-layout.constant'
import { PostStatusAlert } from '@widgets/post-detail/post-status-alert'
import { PostHead } from '@widgets/post-head/post-head'
import { PostTagList } from '@widgets/post-head/post-tag-list'
import { PostProse } from '@widgets/post-prose/post-prose'

type PostPreviewViewProps = {
    editor: PostEditorResponse
    categories: readonly CategoryItem[]
    tags: readonly TagItem[]
}

const MIN_TOC_ITEM_COUNT = 2
const LIST_TRAIL_ITEM = { label: '글', href: '/article' }
const LIST_BACK_LINK = { label: '글 목록', href: '/article' }
const STATUS_TRAIL = {
    draft: { label: '초안', href: '/article?status=draft' },
    scheduled: { label: '예약', href: '/article?status=scheduled' },
    revising: { label: '작업본', href: '/article?status=revising' },
    hidden: { label: '숨김 글', href: '/article?status=hidden' },
} as const

export const PostPreviewView: FC<PostPreviewViewProps> = ({ editor, categories, tags }) => {
    const { post, draft } = editor
    const kind = selectPostPreviewKind(post, draft !== null)
    const tagNames = new Map([...tags.map((tag) => [tag.tagId, tag.tag] as const), ...post.tags.map((tag) => [tag.tagId, tag.tag] as const)])
    const shownPost = draft
        ? {
              ...post,
              title: draft.title,
              description: draft.description,
              categoryId: draft.categoryId,
              categoryName:
                  categories.find((category) => category.categoryId === draft.categoryId)?.category ??
                  (draft.categoryId === post.categoryId ? post.categoryName : null),
              tags: draft.tagIds.flatMap((tagId) => {
                  const tag = tagNames.get(tagId)
                  return tag ? [{ tagId, tag }] : []
              }),
              isNotice: draft.isNotice,
              isHide: draft.isHide,
              isComment: draft.isComment,
              updatedAt: draft.savedAt,
              readingMinutes: undefined,
          }
        : post
    const { content, toc } = renderMarkdown(shownPost.description, { imageMeta: post.images })
    const statusTrail = kind ? STATUS_TRAIL[kind] : null
    const categoryTrail = shownPost.categoryName ? { label: shownPost.categoryName, href: `/article?categoryId=${shownPost.categoryId}` } : null
    const trailItem = statusTrail ?? categoryTrail

    return (
        <>
            <PageBar
                eyebrow='PREVIEW'
                endActions={[
                    <PostEditLink key='edit' postId={post.postId} />,
                    <PostAdminMenu
                        key='more'
                        postId={post.postId}
                        initialFlags={{ isNotice: post.isNotice, isComment: post.isComment, isHide: post.isHide }}
                        commentCount={post.commentCount}
                    />,
                ]}>
                <PageBarTrail
                    items={trailItem ? [LIST_TRAIL_ITEM, trailItem] : [LIST_TRAIL_ITEM]}
                    back={statusTrail ? { label: `${statusTrail.label} 목록`, href: statusTrail.href } : LIST_BACK_LINK}
                />
            </PageBar>
            <div className='flex flex-1 items-stretch'>
                <div className='flex min-w-0 flex-1 flex-col gap-px bg-border'>
                    {kind ? <PostStatusAlert postId={post.postId} kind={kind} publishedAt={post.publishedAt} /> : null}
                    <PostHead post={shownPost} hasFactsColumn isExcerptShown={false} />
                    <PostDetailFacts post={shownPost} className='hidden xl:flex' />
                    {toc.length >= MIN_TOC_ITEM_COUNT ? <PostTocCollapsible items={toc} className='lg:hidden' /> : null}
                    <div data-slot='post-detail-grid' className={POST_PREVIEW_GRID_CLASS_NAME}>
                        <article data-slot={POST_DETAIL_BODY_SLOT} className={cn('min-w-0 bg-card p-4 sm:p-6', POST_PREVIEW_AREA_CLASS_NAME.BODY)}>
                            <PostProse>{content}</PostProse>
                            {shownPost.tags.length > 0 ? <PostTagList tags={shownPost.tags} className='mt-10' /> : null}
                        </article>
                        <aside aria-label='작성자' className={cn(POST_DETAIL_ASIDE_CLASS_NAME, POST_PREVIEW_AREA_CLASS_NAME.ASIDE)}>
                            <div data-slot='post-detail-aside' className={POST_PREVIEW_ASIDE_STICKY_CLASS_NAME}>
                                <OwnerCard />
                            </div>
                        </aside>
                    </div>
                </div>
                <div aria-hidden='true' data-slot='scrollbar-toc-rail' className={POST_DETAIL_RAIL_CLASS_NAME} />
            </div>
            <ScrollbarToc containerSelector={`[data-slot='${POST_DETAIL_BODY_SLOT}']`} contentKey={post.postId} />
        </>
    )
}
