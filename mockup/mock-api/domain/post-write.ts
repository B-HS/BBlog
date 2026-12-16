import type { z } from 'zod'
import { createMockApiError } from '../http/mock-api-error'
import type {
    PostContentInput,
    PostUpdateInput,
    postCreateSchema,
    postDraftSaveSchema,
    postPublishSchema,
    postUnpublishSchema,
} from '../http/request-schema'
import type { MockData, MockPost, MockPostContent, MockPostDraft } from '../state/mock-data.type'
import { findPostDraft } from './post-view'
import { derivePostStatus, formatRevision, resolvePublishedAtOnPublish, resolvePublishedAtOnUnpublish } from './post-status'

type RevisionRequest = { revision?: string; force?: boolean }

type PostChanges = Partial<Pick<MockPost, 'isPublished' | 'publishedAt' | 'updatedAt'>>

const NEW_POST_REVISION = 0
const FIRST_DRAFT_REVISION = 1
const EMPTY_POST_TEXT = ''
const DEFAULT_POST_FLAGS = { isNotice: false, isHide: false, isComment: true } as const

export const findPostOrThrow = (data: MockData, postId: number) => {
    const post = data.posts.find((item) => item.postId === postId)
    if (!post) throw createMockApiError('BLOG_POST_NOT_FOUND')

    return post
}

const assertPublishable = (content: Pick<MockPostContent, 'title' | 'description' | 'categoryId'>) => {
    const isComplete = content.title.trim().length > 0 && content.description.trim().length > 0 && content.categoryId !== null
    if (!isComplete) throw createMockApiError('VALIDATION_ERROR')
}

const assertRevisionMatches = (post: MockPost, draft: MockPostDraft | null, request: RevisionRequest) => {
    if (request.revision === undefined || request.force) return
    if (request.revision !== formatRevision(post.revision, draft?.revision ?? null)) throw createMockApiError('BLOG_POST_CONFLICT')
}

const assertCategoryExists = (data: MockData, categoryId: number | null | undefined) => {
    if (categoryId === null || categoryId === undefined) return
    if (!data.categories.some((category) => category.categoryId === categoryId)) throw createMockApiError('BLOG_CATEGORY_NOT_FOUND')
}

const filterExistingTagIds = (data: MockData, tagIds: readonly number[]) =>
    [...new Set(tagIds)].filter((tagId) => data.tags.some((tag) => tag.tagId === tagId))

const resolvePublishedAt = (params: Parameters<typeof resolvePublishedAtOnPublish>[0]) => {
    const resolved = resolvePublishedAtOnPublish(params)
    if (!resolved.success) throw createMockApiError('VALIDATION_ERROR')

    return resolved.publishedAt
}

const prepareContent = (data: MockData, content: PostContentInput): MockPostContent => {
    assertCategoryExists(data, content.categoryId)

    return { ...content, tagIds: filterExistingTagIds(data, content.tagIds) }
}

const replacePost = (data: MockData, nextPost: MockPost): MockData => ({
    ...data,
    posts: data.posts.map((post) => (post.postId === nextPost.postId ? nextPost : post)),
})

const removeDraft = (data: MockData, postId: number): MockData => ({ ...data, drafts: data.drafts.filter((draft) => draft.postId !== postId) })

const overwritePost = (data: MockData, post: MockPost, content: MockPostContent, changes: PostChanges) => ({
    data: removeDraft(replacePost(data, { ...post, ...content, ...changes, revision: post.revision + 1 }), post.postId),
    revision: formatRevision(post.revision + 1, null),
})

const toIsoOrNull = (date: Date | null) => date?.toISOString() ?? null

export const createPost = (data: MockData, input: z.infer<typeof postCreateSchema>, now: Date) => {
    const content = {
        title: input.title ?? EMPTY_POST_TEXT,
        description: input.description ?? EMPTY_POST_TEXT,
        categoryId: input.categoryId ?? null,
        tagIds: input.tagIds,
        isNotice: input.isNotice ?? DEFAULT_POST_FLAGS.isNotice,
        isHide: input.isHide ?? DEFAULT_POST_FLAGS.isHide,
        isComment: input.isComment ?? DEFAULT_POST_FLAGS.isComment,
    }
    if (input.isPublished) assertPublishable(content)
    const publishedAt = input.isPublished ? resolvePublishedAt({ current: null, requested: input.publishedAt ?? null, now }) : null
    const prepared = prepareContent(data, content)
    const postId = Math.max(0, ...data.posts.map((post) => post.postId)) + 1
    const post: MockPost = {
        ...prepared,
        postId,
        createdAt: now,
        updatedAt: now,
        publishedAt,
        revision: NEW_POST_REVISION,
        views: 0,
        isPublished: input.isPublished,
    }

    return {
        data: { ...data, posts: [...data.posts, post] },
        result: {
            postId,
            status: derivePostStatus(post, now),
            publishedAt: toIsoOrNull(publishedAt),
            revision: formatRevision(NEW_POST_REVISION, null),
        },
    }
}

const resolveLegacyPublishedAt = (post: MockPost, input: PostUpdateInput, now: Date) => {
    if (!(input.isPublished ?? post.isPublished)) return resolvePublishedAtOnUnpublish({ current: post, now })
    if (post.isPublished && input.publishedAt === undefined) return post.publishedAt

    return resolvePublishedAt({ current: post, requested: input.publishedAt ?? null, now })
}

export const updatePost = (data: MockData, postId: number, input: PostUpdateInput, now: Date) => {
    const post = findPostOrThrow(data, postId)
    const draft = findPostDraft(data, postId)
    assertRevisionMatches(post, draft, input)

    const isPublishedAfter = input.isPublished ?? post.isPublished
    const mergedDraft = post.isPublished && !isPublishedAfter ? draft : null
    const content = {
        title: input.title ?? mergedDraft?.title,
        description: input.description ?? mergedDraft?.description,
        categoryId: input.categoryId ?? mergedDraft?.categoryId,
        tagIds: input.tagIds ?? mergedDraft?.tagIds,
    }
    const isContentWritten = Object.values(content).some((value) => value !== undefined)
    if (isPublishedAfter && (isContentWritten || !post.isPublished)) {
        assertPublishable({
            title: content.title ?? post.title,
            description: content.description ?? post.description,
            categoryId: content.categoryId === undefined ? post.categoryId : content.categoryId,
        })
    }
    const publishedAt = resolveLegacyPublishedAt(post, input, now)
    assertCategoryExists(data, content.categoryId)

    const nextPost: MockPost = {
        ...post,
        title: content.title ?? post.title,
        description: content.description ?? post.description,
        categoryId: content.categoryId === undefined ? post.categoryId : content.categoryId,
        tagIds: content.tagIds ? filterExistingTagIds(data, content.tagIds) : post.tagIds,
        isNotice: input.isNotice ?? post.isNotice,
        isHide: input.isHide ?? post.isHide,
        isComment: input.isComment ?? post.isComment,
        isPublished: isPublishedAfter,
        publishedAt,
        updatedAt: isContentWritten ? now : post.updatedAt,
        revision: post.revision + 1,
    }
    const nextData = replacePost(data, nextPost)

    return {
        data: mergedDraft ? removeDraft(nextData, postId) : nextData,
        result: {
            postId,
            status: derivePostStatus(nextPost, now),
            publishedAt: toIsoOrNull(publishedAt),
            revision: formatRevision(post.revision + 1, mergedDraft ? null : (draft?.revision ?? null)),
        },
    }
}

const writePostDraft = (data: MockData, post: MockPost, draft: MockPostDraft | null, content: MockPostContent, now: Date) => {
    if (!draft) {
        const created = { ...content, postId: post.postId, revision: FIRST_DRAFT_REVISION, baseRevision: post.revision, savedAt: now, createdAt: now }
        return { data: { ...data, drafts: [...data.drafts, created] }, revision: formatRevision(post.revision, FIRST_DRAFT_REVISION) }
    }

    const updated = { ...draft, ...content, revision: draft.revision + 1, savedAt: now }
    return {
        data: { ...data, drafts: data.drafts.map((item) => (item.postId === post.postId ? updated : item)) },
        revision: formatRevision(post.revision, updated.revision),
    }
}

export const savePostDraft = (data: MockData, postId: number, input: z.infer<typeof postDraftSaveSchema>, now: Date) => {
    const post = findPostOrThrow(data, postId)
    const draft = findPostDraft(data, postId)
    const { revision: _revision, force: _force, ...content } = input
    assertRevisionMatches(post, draft, input)
    const status = derivePostStatus(post, now)
    if (status === 'scheduled') assertPublishable(content)
    const prepared = prepareContent(data, content)
    const target: 'draft' | 'post' = status === 'published' ? 'draft' : 'post'
    const written = target === 'draft' ? writePostDraft(data, post, draft, prepared, now) : overwritePost(data, post, prepared, { updatedAt: now })

    return { data: written.data, result: { postId, target, revision: written.revision, savedAt: now.toISOString() } }
}

export const discardPostDraft = (data: MockData, postId: number) => {
    const post = findPostOrThrow(data, postId)
    if (!findPostDraft(data, postId)) return { data, result: { postId, discarded: false, revision: formatRevision(post.revision, null) } }

    return {
        data: removeDraft(replacePost(data, { ...post, revision: post.revision + 1 }), postId),
        result: { postId, discarded: true, revision: formatRevision(post.revision + 1, null) },
    }
}

export const publishPost = (data: MockData, postId: number, input: z.infer<typeof postPublishSchema>, now: Date) => {
    const post = findPostOrThrow(data, postId)
    assertRevisionMatches(post, findPostDraft(data, postId), input)
    assertPublishable(input.content)
    const publishedAt = resolvePublishedAt({ current: post, requested: input.publishedAt ?? null, now })
    const written = overwritePost(data, post, prepareContent(data, input.content), { isPublished: true, publishedAt, updatedAt: now })

    return {
        data: written.data,
        result: {
            postId,
            status: derivePostStatus({ isPublished: true, publishedAt }, now),
            publishedAt: publishedAt.toISOString(),
            revision: written.revision,
        },
    }
}

export const unpublishPost = (data: MockData, postId: number, input: z.infer<typeof postUnpublishSchema>, now: Date) => {
    const post = findPostOrThrow(data, postId)
    assertRevisionMatches(post, findPostDraft(data, postId), input)
    const prepared = prepareContent(data, input.content)
    const publishedAt = resolvePublishedAtOnUnpublish({ current: post, now })
    const written = overwritePost(data, post, prepared, { isPublished: false, publishedAt, updatedAt: now })

    return { data: written.data, result: { postId, status: 'draft' as const, revision: written.revision } }
}

export const deletePost = (data: MockData, postId: number) => {
    findPostOrThrow(data, postId)

    return {
        data: {
            ...removeDraft(data, postId),
            posts: data.posts.filter((post) => post.postId !== postId),
            comments: data.comments.filter((comment) => comment.postId !== postId),
        },
        result: { postId },
    }
}
