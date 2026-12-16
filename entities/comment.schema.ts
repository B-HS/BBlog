import { z } from 'zod'
import { createApiDataSchema, entityIdSchema, isoDateStringSchema } from '@lib/api/api-response.schema'

export const commentRecordSchema = z.object({
    commentId: entityIdSchema,
    postId: entityIdSchema,
    userId: z.string(),
    userName: z.string(),
    userImage: z.string().nullable(),
    comment: z.string(),
    createdAt: isoDateStringSchema,
    updatedAt: isoDateStringSchema,
    isHide: z.boolean(),
})

export type CommentRecord = z.infer<typeof commentRecordSchema>

export const commentCreateRequestSchema = z.object({ postId: entityIdSchema, comment: z.string(), isHide: z.boolean() })

export type CommentCreateRequest = z.infer<typeof commentCreateRequestSchema>

export const commentUpdateRequestSchema = z.object({ comment: z.string().optional(), isHide: z.boolean().optional() })

export type CommentUpdateRequest = z.infer<typeof commentUpdateRequestSchema>

export const commentCreateResultSchema = z.object({ commentId: entityIdSchema })

export type CommentCreateResult = z.infer<typeof commentCreateResultSchema>

export const commentMutationResultSchema = z.object({ success: z.literal(true), postId: entityIdSchema })

export type CommentMutationResult = z.infer<typeof commentMutationResultSchema>

export const adminCommentHideResultSchema = z.object({ commentId: entityIdSchema, isHide: z.boolean() })

export type AdminCommentHideResult = z.infer<typeof adminCommentHideResultSchema>

export const adminCommentDeleteResultSchema = z.object({ commentId: entityIdSchema })

export type AdminCommentDeleteResult = z.infer<typeof adminCommentDeleteResultSchema>

export const commentListApiSchema = createApiDataSchema(z.object({ comments: z.array(commentRecordSchema) })).transform(({ comments }) => comments)

export const commentCreateApiSchema = createApiDataSchema(commentCreateResultSchema)

export const commentMutationApiSchema = createApiDataSchema(commentMutationResultSchema)

export const adminCommentHideApiSchema = createApiDataSchema(adminCommentHideResultSchema)

export const adminCommentDeleteApiSchema = createApiDataSchema(adminCommentDeleteResultSchema)
