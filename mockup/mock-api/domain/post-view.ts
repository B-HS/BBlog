import { countReadingMinutes, createExcerpt } from '@entities/post-summary.util'
import type { MockData, MockPost, MockPostDraft } from '../state/mock-data.type'
import { MOCK_IMAGE_PUBLIC_BASE_URL } from '../seed/fixture-url'
import { extractMarkdownImageUrls, toR2Key } from './markdown-images'
import { derivePostStatus, formatRevision, isPublicPost } from './post-status'

export type PostViewContext = { data: MockData; now: Date; isAdmin: boolean }

const FEED_DESCRIPTION_HEAD_LENGTH = 4000
const MISSING_TIME = Number.NEGATIVE_INFINITY

const toTimeOrMissing = (date: Date | null) => date?.getTime() ?? MISSING_TIME

export const comparePublishedDesc = (a: MockPost, b: MockPost) =>
    toTimeOrMissing(b.publishedAt) - toTimeOrMissing(a.publishedAt) || b.postId - a.postId

export const findCategoryName = (data: MockData, categoryId: number | null) =>
    categoryId === null ? null : (data.categories.find((category) => category.categoryId === categoryId)?.category ?? null)

export const findPostDraft = (data: MockData, postId: number) => data.drafts.find((draft) => draft.postId === postId) ?? null

const toTagRefs = (data: MockData, tagIds: readonly number[]) =>
    tagIds.flatMap((tagId) => {
        const tag = data.tags.find((item) => item.tagId === tagId)
        return tag ? [{ tagId: tag.tagId, tag: tag.tag }] : []
    })

const findBodyImages = (data: MockData, description: string) =>
    extractMarkdownImageUrls(description).flatMap((url) => {
        const r2Key = toR2Key(url, MOCK_IMAGE_PUBLIC_BASE_URL)
        const asset = r2Key ? data.images.find((image) => image.r2Key === r2Key) : undefined
        if (!asset || asset.width === null || asset.height === null) return []

        return [{ url, width: asset.width, height: asset.height }]
    })

export const toPostListItem = (post: MockPost, { data, now, isAdmin }: PostViewContext) => ({
    postId: post.postId,
    categoryId: post.categoryId,
    categoryName: findCategoryName(data, post.categoryId),
    title: post.title,
    description: post.description,
    updatedAt: post.updatedAt.toISOString(),
    createdAt: post.createdAt.toISOString(),
    views: post.views,
    isPublished: post.isPublished,
    isHide: post.isHide,
    isNotice: post.isNotice,
    isComment: post.isComment,
    tags: toTagRefs(data, post.tagIds),
    publishedAt: post.publishedAt?.toISOString() ?? null,
    status: derivePostStatus(post, now),
    excerpt: createExcerpt(post.description),
    readingMinutes: countReadingMinutes(post.description),
    commentCount: data.comments.filter((comment) => comment.postId === post.postId).length,
    hasDraft: isAdmin && findPostDraft(data, post.postId) !== null,
})

export const toPostSummary = ({ description: _description, ...summary }: ReturnType<typeof toPostListItem>) => summary

export const toPostDetail = (post: MockPost, context: PostViewContext) => ({
    ...toPostListItem(post, context),
    images: findBodyImages(context.data, post.description),
})

const toAdjacentPost = (data: MockData, post: MockPost | undefined) => {
    if (!post?.publishedAt) return null

    return {
        postId: post.postId,
        title: post.title,
        categoryId: post.categoryId,
        categoryName: findCategoryName(data, post.categoryId),
        publishedAt: post.publishedAt.toISOString(),
    }
}

export const findAdjacentPosts = (data: MockData, target: MockPost, now: Date) => {
    const newestFirst = data.posts.filter((post) => isPublicPost(post, now)).toSorted(comparePublishedDesc)

    return {
        prev: toAdjacentPost(
            data,
            newestFirst.find((post) => comparePublishedDesc(target, post) < 0),
        ),
        next: toAdjacentPost(
            data,
            newestFirst.findLast((post) => comparePublishedDesc(target, post) > 0),
        ),
    }
}

export const toFeedPost = (post: MockPost, data: MockData) => ({
    postId: post.postId,
    title: post.title,
    excerpt: createExcerpt(post.description.slice(0, FEED_DESCRIPTION_HEAD_LENGTH)),
    categoryId: post.categoryId,
    categoryName: findCategoryName(data, post.categoryId),
    tags: toTagRefs(data, post.tagIds),
    updatedAt: post.updatedAt.toISOString(),
    publishedAt: post.publishedAt?.toISOString() ?? null,
})

export const toPostDraftView = (draft: MockPostDraft, postRevision: number) => ({
    title: draft.title,
    description: draft.description,
    categoryId: draft.categoryId,
    tagIds: [...draft.tagIds],
    isNotice: draft.isNotice,
    isHide: draft.isHide,
    isComment: draft.isComment,
    savedAt: draft.savedAt.toISOString(),
    revision: draft.revision,
    baseRevision: draft.baseRevision,
    isStale: draft.baseRevision !== postRevision,
})

export const toPostEditorResponse = (post: MockPost, context: PostViewContext) => {
    const draft = findPostDraft(context.data, post.postId)

    return {
        post: toPostDetail(post, { ...context, isAdmin: true }),
        draft: draft ? toPostDraftView(draft, post.revision) : null,
        revision: formatRevision(post.revision, draft?.revision ?? null),
    }
}
