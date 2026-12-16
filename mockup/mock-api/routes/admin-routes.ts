import { z } from 'zod'
import { requireAdminUser } from '../auth/mock-session'
import { localBody, rootBody } from '../contract/contract-target'
import { derivePostStatus, matchesPostListStatus } from '../domain/post-status'
import { findCategoryName, findPostDraft, toPostEditorResponse } from '../domain/post-view'
import { deletePost, findPostOrThrow, updatePost } from '../domain/post-write'
import { createMockApiError } from '../http/mock-api-error'
import { successResult } from '../http/mock-result'
import { jsonRoute, type MockRouteContext } from '../http/mock-route'
import { parseInput, readJsonBody } from '../http/request-input'
import { hideToggleSchema } from '../http/request-schema'
import { getMockNow, truncateToSecond } from '../state/mock-clock'
import { getMockData, updateMockData } from '../state/mock-store'
import { parseCommentId } from './comment-routes'
import { parsePostId } from './post-routes'

const adminPostListSchema = z.object({
    success: z.literal(true),
    data: z.object({
        posts: z.array(
            z.object({
                postId: z.number(),
                categoryId: z.number().nullable(),
                categoryName: z.string().nullable(),
                title: z.string(),
                isPublished: z.boolean(),
                isHide: z.boolean(),
                createdAt: z.iso.datetime(),
                publishedAt: z.iso.datetime().nullable(),
                hasDraft: z.boolean(),
                status: z.enum(['draft', 'scheduled', 'published']),
            }),
        ),
    }),
})

const listAdminPosts = ({ viewer }: MockRouteContext) => {
    requireAdminUser(viewer)
    const data = getMockData()
    const now = getMockNow()
    const posts = data.posts
        .toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .map((post) => ({
            postId: post.postId,
            categoryId: post.categoryId,
            categoryName: findCategoryName(data, post.categoryId),
            title: post.title,
            isPublished: post.isPublished,
            isHide: post.isHide,
            createdAt: post.createdAt.toISOString(),
            publishedAt: post.publishedAt?.toISOString() ?? null,
            hasDraft: findPostDraft(data, post.postId) !== null,
            status: derivePostStatus(post, now),
        }))

    return successResult({ posts })
}

const countAdminPosts = ({ viewer }: MockRouteContext) => {
    requireAdminUser(viewer)
    const { posts, drafts } = getMockData()
    const now = getMockNow()
    const count = (status: 'published' | 'scheduled' | 'draft' | 'hidden' | 'revising') =>
        posts.filter((post) => matchesPostListStatus(post, status, drafts, now)).length

    return successResult({
        published: count('published'),
        scheduled: count('scheduled'),
        draft: count('draft'),
        hidden: count('hidden'),
        revising: count('revising'),
    })
}

const getEditorState = ({ viewer, params }: MockRouteContext) => {
    requireAdminUser(viewer)
    const data = getMockData()
    const post = findPostOrThrow(data, parsePostId(params.id))

    return successResult(toPostEditorResponse(post, { data, now: getMockNow(), isAdmin: true }))
}

const removePost = ({ viewer, params }: MockRouteContext) => {
    requireAdminUser(viewer)
    const { data, result } = deletePost(getMockData(), parsePostId(params.id))
    updateMockData(() => data)

    return successResult(result)
}

const toggleHidePost = async ({ viewer, params, request }: MockRouteContext) => {
    requireAdminUser(viewer)
    const input = parseInput(hideToggleSchema, await readJsonBody(request))
    const { data, result } = updatePost(getMockData(), parsePostId(params.id), { isHide: input.isHide }, truncateToSecond(getMockNow()))
    updateMockData(() => data)

    return successResult(result)
}

const setCommentHide = async ({ viewer, params, request }: MockRouteContext) => {
    requireAdminUser(viewer)
    const commentId = parseCommentId(params.id)
    const input = parseInput(hideToggleSchema, await readJsonBody(request))
    if (!getMockData().comments.some((comment) => comment.commentId === commentId)) throw createMockApiError('BLOG_COMMENT_NOT_FOUND')

    updateMockData((current) => ({
        ...current,
        comments: current.comments.map((comment) => (comment.commentId === commentId ? { ...comment, isHide: input.isHide } : comment)),
    }))

    return successResult({ commentId, isHide: input.isHide })
}

const removeComment = ({ viewer, params }: MockRouteContext) => {
    requireAdminUser(viewer)
    const commentId = parseCommentId(params.id)
    if (!getMockData().comments.some((comment) => comment.commentId === commentId)) throw createMockApiError('BLOG_COMMENT_NOT_FOUND')

    updateMockData((current) => ({ ...current, comments: current.comments.filter((comment) => comment.commentId !== commentId) }))

    return successResult({ commentId })
}

export const ADMIN_ROUTES = [
    jsonRoute('GET', '/api/blog/admin/posts', [localBody('adminPostList', adminPostListSchema)], listAdminPosts),
    jsonRoute('GET', '/api/blog/admin/posts/counts', [rootBody('adminPostCountsApiSchema')], countAdminPosts),
    jsonRoute('GET', '/api/blog/admin/posts/:id', [rootBody('postEditorApiSchema')], getEditorState),
    jsonRoute('DELETE', '/api/blog/admin/posts/:id', [rootBody('postDeleteApiSchema')], removePost),
    jsonRoute('PATCH', '/api/blog/admin/posts/:id', [rootBody('postMutationApiSchema')], toggleHidePost),
    jsonRoute('PATCH', '/api/blog/admin/comments/:id', [rootBody('adminCommentHideApiSchema')], setCommentHide),
    jsonRoute('DELETE', '/api/blog/admin/comments/:id', [rootBody('adminCommentDeleteApiSchema')], removeComment),
]
