import { findSessionUser, isAdminViewer, requireSessionUser } from '../auth/mock-session'
import { rootBody } from '../contract/contract-target'
import { isPublicPost } from '../domain/post-status'
import { createMockApiError } from '../http/mock-api-error'
import { successResult } from '../http/mock-result'
import { jsonRoute, type MockRouteContext } from '../http/mock-route'
import { parseInput, readJsonBody, readQuery } from '../http/request-input'
import { commentCreateSchema, commentListQuerySchema, commentUpdateSchema } from '../http/request-schema'
import { getMockNow, truncateToSecond } from '../state/mock-clock'
import { getMockData, updateMockData } from '../state/mock-store'

const findOwnComment = (commentId: number, userId: string, isAdmin: boolean) => {
    const data = getMockData()
    const comment = data.comments.find((item) => item.commentId === commentId)
    if (!comment || comment.userId !== userId) throw createMockApiError('BLOG_COMMENT_NOT_FOUND')

    const post = data.posts.find((item) => item.postId === comment.postId)
    if (!isAdmin && (!post || !isPublicPost(post, getMockNow()))) throw createMockApiError('BLOG_COMMENT_NOT_FOUND')

    return comment
}

const assertCommentablePost = (postId: number, isAdmin: boolean) => {
    const post = getMockData().posts.find((item) => item.postId === postId)
    if (!post || (!isAdmin && !isPublicPost(post, getMockNow()))) throw createMockApiError('BLOG_POST_NOT_FOUND')

    return post
}

export const parseCommentId = (rawId: string | undefined) => {
    const commentId = Number(rawId)
    if (Number.isNaN(commentId)) throw createMockApiError('BLOG_COMMENT_NOT_FOUND')

    return commentId
}

const listComments = ({ url, viewer }: MockRouteContext) => {
    const { postId } = parseInput(commentListQuerySchema, readQuery(url))
    const isAdmin = isAdminViewer(viewer)
    assertCommentablePost(postId, isAdmin)
    const viewerId = findSessionUser(viewer)?.id ?? null
    const comments = getMockData()
        .comments.filter((comment) => comment.postId === postId)
        .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt) || b.commentId - a.commentId)
        .map((comment) => (!comment.isHide || isAdmin || comment.userId === viewerId ? comment : { ...comment, comment: '' }))

    return successResult({ comments })
}

const createComment = async ({ viewer, request }: MockRouteContext) => {
    const user = requireSessionUser(viewer)
    const input = parseInput(commentCreateSchema, await readJsonBody(request))
    const post = assertCommentablePost(input.postId, false)
    if (!post.isComment) throw createMockApiError('FORBIDDEN')

    const now = truncateToSecond(getMockNow()).toISOString()
    const commentId = Math.max(0, ...getMockData().comments.map((comment) => comment.commentId)) + 1
    const comment = {
        commentId,
        postId: input.postId,
        userId: user.id,
        userName: user.name,
        userImage: user.image,
        comment: input.comment,
        createdAt: now,
        updatedAt: now,
        isHide: input.isHide,
    }
    updateMockData((current) => ({ ...current, comments: [...current.comments, comment] }))

    return successResult({ commentId })
}

const updateComment = async ({ viewer, params, request }: MockRouteContext) => {
    const user = requireSessionUser(viewer)
    const commentId = parseCommentId(params.id)
    const input = parseInput(commentUpdateSchema, await readJsonBody(request))
    const { postId } = findOwnComment(commentId, user.id, isAdminViewer(viewer))
    const updatedAt = truncateToSecond(getMockNow()).toISOString()

    updateMockData((current) => ({
        ...current,
        comments: current.comments.map((comment) =>
            comment.commentId === commentId
                ? { ...comment, comment: input.comment ?? comment.comment, isHide: input.isHide ?? comment.isHide, updatedAt }
                : comment,
        ),
    }))

    return successResult({ success: true, postId })
}

const deleteComment = ({ viewer, params }: MockRouteContext) => {
    const user = requireSessionUser(viewer)
    const commentId = parseCommentId(params.id)
    const { postId } = findOwnComment(commentId, user.id, isAdminViewer(viewer))
    updateMockData((current) => ({ ...current, comments: current.comments.filter((comment) => comment.commentId !== commentId) }))

    return successResult({ success: true, postId })
}

export const COMMENT_ROUTES = [
    jsonRoute('GET', '/api/blog/comments', [rootBody('commentListApiSchema')], listComments),
    jsonRoute('POST', '/api/blog/comments', [rootBody('commentCreateApiSchema')], createComment),
    jsonRoute('PATCH', '/api/blog/comments/:id', [rootBody('commentMutationApiSchema')], updateComment),
    jsonRoute('DELETE', '/api/blog/comments/:id', [rootBody('commentMutationApiSchema')], deleteComment),
]
