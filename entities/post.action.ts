'use server'

import { z } from 'zod'
import { entityIdSchema } from '@lib/api/api-response.schema'
import { runViewerAction } from '@lib/api/run-viewer-action'
import { CACHE_TAG } from '@lib/cache/cache-tag'
import {
    postCreateRequestSchema,
    postDeleteApiSchema,
    postDraftDiscardApiSchema,
    postDraftSaveApiSchema,
    postDraftSaveRequestSchema,
    postFlagsUpdateRequestSchema,
    postMutationApiSchema,
    postPublishApiSchema,
    postPublishRequestSchema,
    postUnpublishApiSchema,
    postUnpublishRequestSchema,
    type PostCreateRequest,
    type PostDraftSaveRequest,
    type PostFlagsUpdateRequest,
    type PostPublishRequest,
    type PostUnpublishRequest,
} from '@entities/post-admin.schema'

const postTargetSchema = z.object({ postId: entityIdSchema })
const postDraftSaveInputSchema = postTargetSchema.extend({ body: postDraftSaveRequestSchema })
const postPublishInputSchema = postTargetSchema.extend({ body: postPublishRequestSchema })
const postUnpublishInputSchema = postTargetSchema.extend({ body: postUnpublishRequestSchema })
const postFlagsInputSchema = postTargetSchema.extend({ body: postFlagsUpdateRequestSchema })

const createPublishedPostTags = (postId: number) => [CACHE_TAG.POSTS, CACHE_TAG.POST(postId), CACHE_TAG.CATEGORIES, CACHE_TAG.TAGS]

export const createPostAction = async (input: PostCreateRequest) =>
    runViewerAction({
        input,
        inputSchema: postCreateRequestSchema,
        request: (body) => ({ method: 'POST', path: '/api/blog/posts', body }),
        responseSchema: postMutationApiSchema,
        invalidate: (body) => (body.isPublished ? [CACHE_TAG.POSTS, CACHE_TAG.CATEGORIES, CACHE_TAG.TAGS] : []),
    })

export const savePostDraftAction = async (postId: number, input: PostDraftSaveRequest) =>
    runViewerAction({
        input: { postId, body: input },
        inputSchema: postDraftSaveInputSchema,
        request: (parsed) => ({ method: 'PUT', path: `/api/blog/posts/${parsed.postId}/draft`, body: parsed.body }),
        responseSchema: postDraftSaveApiSchema,
        invalidate: () => [],
    })

export const publishPostAction = async (postId: number, input: PostPublishRequest) =>
    runViewerAction({
        input: { postId, body: input },
        inputSchema: postPublishInputSchema,
        request: (parsed) => ({ method: 'POST', path: `/api/blog/posts/${parsed.postId}/publish`, body: parsed.body }),
        responseSchema: postPublishApiSchema,
        invalidate: (parsed) => createPublishedPostTags(parsed.postId),
    })

export const unpublishPostAction = async (postId: number, input: PostUnpublishRequest) =>
    runViewerAction({
        input: { postId, body: input },
        inputSchema: postUnpublishInputSchema,
        request: (parsed) => ({ method: 'POST', path: `/api/blog/posts/${parsed.postId}/unpublish`, body: parsed.body }),
        responseSchema: postUnpublishApiSchema,
        invalidate: (parsed) => createPublishedPostTags(parsed.postId),
    })

export const discardPostDraftAction = async (postId: number) =>
    runViewerAction({
        input: { postId },
        inputSchema: postTargetSchema,
        request: (parsed) => ({ method: 'DELETE', path: `/api/blog/posts/${parsed.postId}/draft` }),
        responseSchema: postDraftDiscardApiSchema,
        invalidate: () => [],
    })

export const updatePostFlagsAction = async (postId: number, input: PostFlagsUpdateRequest) =>
    runViewerAction({
        input: { postId, body: input },
        inputSchema: postFlagsInputSchema,
        request: (parsed) => ({ method: 'PUT', path: `/api/blog/posts/${parsed.postId}`, body: parsed.body }),
        responseSchema: postMutationApiSchema,
        invalidate: (parsed) => createPublishedPostTags(parsed.postId),
    })

export const deletePostAction = async (postId: number) =>
    runViewerAction({
        input: { postId },
        inputSchema: postTargetSchema,
        request: (parsed) => ({ method: 'DELETE', path: `/api/blog/admin/posts/${parsed.postId}` }),
        responseSchema: postDeleteApiSchema,
        invalidate: (parsed) => [...createPublishedPostTags(parsed.postId), CACHE_TAG.COMMENTS(parsed.postId)],
    })
