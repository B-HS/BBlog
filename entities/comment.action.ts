'use server'

import { z } from 'zod'
import { entityIdSchema } from '@lib/api/api-response.schema'
import { runViewerAction } from '@lib/api/run-viewer-action'
import { CACHE_TAG } from '@lib/cache/cache-tag'
import {
    adminCommentDeleteApiSchema,
    adminCommentHideApiSchema,
    commentCreateApiSchema,
    commentCreateRequestSchema,
    commentMutationApiSchema,
    commentUpdateRequestSchema,
    type CommentCreateRequest,
    type CommentUpdateRequest,
} from '@entities/comment.schema'

const commentTargetSchema = z.object({ commentId: entityIdSchema, postId: entityIdSchema })
const commentUpdateInputSchema = commentTargetSchema.extend({ body: commentUpdateRequestSchema })
const adminCommentHideInputSchema = commentTargetSchema.extend({ isHide: z.boolean() })

const createCommentTags = (postId: number) => [CACHE_TAG.COMMENTS(postId), CACHE_TAG.POST(postId)]

export const createCommentAction = async (input: CommentCreateRequest) =>
    runViewerAction({
        input,
        inputSchema: commentCreateRequestSchema,
        request: (body) => ({ method: 'POST', path: '/api/blog/comments', body }),
        responseSchema: commentCreateApiSchema,
        invalidate: (body) => createCommentTags(body.postId),
    })

export const updateCommentAction = async (commentId: number, postId: number, input: CommentUpdateRequest) =>
    runViewerAction({
        input: { commentId, postId, body: input },
        inputSchema: commentUpdateInputSchema,
        request: (parsed) => ({ method: 'PATCH', path: `/api/blog/comments/${parsed.commentId}`, body: parsed.body }),
        responseSchema: commentMutationApiSchema,
        invalidate: (_input, result) => createCommentTags(result.postId),
    })

export const deleteCommentAction = async (commentId: number, postId: number) =>
    runViewerAction({
        input: { commentId, postId },
        inputSchema: commentTargetSchema,
        request: (parsed) => ({ method: 'DELETE', path: `/api/blog/comments/${parsed.commentId}` }),
        responseSchema: commentMutationApiSchema,
        invalidate: (_input, result) => createCommentTags(result.postId),
    })

export const adminHideCommentAction = async (commentId: number, postId: number, isHide: boolean) =>
    runViewerAction({
        input: { commentId, postId, isHide },
        inputSchema: adminCommentHideInputSchema,
        request: (parsed) => ({ method: 'PATCH', path: `/api/blog/admin/comments/${parsed.commentId}`, body: { isHide: parsed.isHide } }),
        responseSchema: adminCommentHideApiSchema,
        invalidate: (parsed) => createCommentTags(parsed.postId),
    })

export const adminDeleteCommentAction = async (commentId: number, postId: number) =>
    runViewerAction({
        input: { commentId, postId },
        inputSchema: commentTargetSchema,
        request: (parsed) => ({ method: 'DELETE', path: `/api/blog/admin/comments/${parsed.commentId}` }),
        responseSchema: adminCommentDeleteApiSchema,
        invalidate: (parsed) => createCommentTags(parsed.postId),
    })
