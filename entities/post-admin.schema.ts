import { z } from 'zod'
import { countSchema, createApiDataSchema, entityIdSchema, isoDateStringSchema, offsetIsoDateStringSchema } from '@lib/api/api-response.schema'
import { postDetailSchema, postFlagsSchema, postStatusSchema } from '@entities/post.schema'

export const postContentInputSchema = postFlagsSchema.extend({
    title: z.string(),
    description: z.string(),
    categoryId: entityIdSchema.nullable(),
    tagIds: z.array(entityIdSchema),
})

export type PostContentInput = z.infer<typeof postContentInputSchema>

export const postCreateRequestSchema = postContentInputSchema.partial().extend({
    isPublished: z.boolean().optional(),
    publishedAt: offsetIsoDateStringSchema.nullable().optional(),
})

export type PostCreateRequest = z.infer<typeof postCreateRequestSchema>

export const postMutationResultSchema = z.object({
    postId: entityIdSchema,
    status: postStatusSchema,
    publishedAt: isoDateStringSchema.nullable(),
    revision: z.string(),
})

export type PostMutationResult = z.infer<typeof postMutationResultSchema>

export const postUpdateRequestSchema = postContentInputSchema.omit({ categoryId: true }).partial().extend({
    categoryId: entityIdSchema.optional(),
    isPublished: z.boolean().optional(),
    publishedAt: offsetIsoDateStringSchema.nullable().optional(),
    revision: z.string().optional(),
})

export type PostUpdateRequest = z.infer<typeof postUpdateRequestSchema>

export const postFlagsUpdateRequestSchema = postFlagsSchema.partial().extend({ revision: z.string().optional() })

export type PostFlagsUpdateRequest = z.infer<typeof postFlagsUpdateRequestSchema>

export const postDraftSchema = postContentInputSchema.extend({
    savedAt: isoDateStringSchema,
    revision: z.number().int(),
    baseRevision: z.number().int(),
    isStale: z.boolean(),
})

export type PostDraft = z.infer<typeof postDraftSchema>

export const postEditorResponseSchema = z.object({ post: postDetailSchema, draft: postDraftSchema.nullable(), revision: z.string() })

export type PostEditorResponse = z.infer<typeof postEditorResponseSchema>

export const postDraftSaveRequestSchema = postContentInputSchema.extend({ revision: z.string(), force: z.boolean().optional() })

export type PostDraftSaveRequest = z.infer<typeof postDraftSaveRequestSchema>

export const postDraftSaveResponseSchema = z.object({
    postId: entityIdSchema,
    target: z.enum(['post', 'draft']),
    revision: z.string(),
    savedAt: isoDateStringSchema,
})

export type PostDraftSaveResponse = z.infer<typeof postDraftSaveResponseSchema>

export const postDraftDiscardResponseSchema = z.object({ postId: entityIdSchema, discarded: z.boolean(), revision: z.string() })

export type PostDraftDiscardResponse = z.infer<typeof postDraftDiscardResponseSchema>

export const postPublishRequestSchema = z.object({
    content: postContentInputSchema,
    publishedAt: offsetIsoDateStringSchema.nullable().optional(),
    revision: z.string(),
    force: z.boolean().optional(),
})

export type PostPublishRequest = z.infer<typeof postPublishRequestSchema>

export const postPublishResponseSchema = z.object({
    postId: entityIdSchema,
    status: postStatusSchema.extract(['scheduled', 'published']),
    publishedAt: isoDateStringSchema,
    revision: z.string(),
})

export type PostPublishResponse = z.infer<typeof postPublishResponseSchema>

export const postUnpublishRequestSchema = z.object({ content: postContentInputSchema, revision: z.string(), force: z.boolean().optional() })

export type PostUnpublishRequest = z.infer<typeof postUnpublishRequestSchema>

export const postUnpublishResponseSchema = z.object({ postId: entityIdSchema, status: z.literal('draft'), revision: z.string() })

export type PostUnpublishResponse = z.infer<typeof postUnpublishResponseSchema>

export const adminPostCountsSchema = z.object({
    published: countSchema,
    scheduled: countSchema,
    draft: countSchema,
    hidden: countSchema,
    revising: countSchema,
})

export type AdminPostCounts = z.infer<typeof adminPostCountsSchema>

export const postDeleteResultSchema = z.object({ postId: entityIdSchema })

export type PostDeleteResult = z.infer<typeof postDeleteResultSchema>

export const postEditorApiSchema = createApiDataSchema(postEditorResponseSchema)

export const adminPostCountsApiSchema = createApiDataSchema(adminPostCountsSchema)

export const postMutationApiSchema = createApiDataSchema(postMutationResultSchema)

export const postDraftSaveApiSchema = createApiDataSchema(postDraftSaveResponseSchema)

export const postDraftDiscardApiSchema = createApiDataSchema(postDraftDiscardResponseSchema)

export const postPublishApiSchema = createApiDataSchema(postPublishResponseSchema)

export const postUnpublishApiSchema = createApiDataSchema(postUnpublishResponseSchema)

export const postDeleteApiSchema = createApiDataSchema(postDeleteResultSchema)
