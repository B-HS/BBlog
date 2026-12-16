import { z } from 'zod'
import { countSchema, createApiDataSchema, isoDateStringSchema } from '@lib/api/api-response.schema'

export const messageImageSchema = z.object({
    id: z.string(),
    url: z.string(),
    mimeType: z.string(),
    width: z.number().int().nullable(),
    height: z.number().int().nullable(),
})

export type MessageImage = z.infer<typeof messageImageSchema>

export const messageRecordSchema = z.object({
    id: z.string(),
    userId: z.string(),
    body: z.string(),
    replyToId: z.string().nullable(),
    retweetOfId: z.string().nullable(),
    createdAt: isoDateStringSchema,
    updatedAt: isoDateStringSchema,
    deletedAt: isoDateStringSchema.nullable(),
    images: z.array(messageImageSchema),
    user: z.object({ id: z.string(), name: z.string(), image: z.string().nullable() }),
})

export type MessageRecord = z.infer<typeof messageRecordSchema>

export const messagePageSchema = z.object({
    content: z.array(messageRecordSchema),
    totalElements: countSchema,
    totalPages: countSchema,
    prev: z.number().int().nullable(),
    next: z.number().int().nullable(),
})

export type MessagePage = z.infer<typeof messagePageSchema>

export const messageIdSchema = z.uuid()

export const messageCreateRequestSchema = z.object({ body: z.string(), imageIds: z.array(z.uuid()) })

export type MessageCreateRequest = z.infer<typeof messageCreateRequestSchema>

export const messageCreateResultSchema = z.object({ id: z.string() })

export type MessageCreateResult = z.infer<typeof messageCreateResultSchema>

export const messageDeleteResultSchema = z.object({ success: z.literal(true), id: z.string() })

export type MessageDeleteResult = z.infer<typeof messageDeleteResultSchema>

export const messagePageApiSchema = createApiDataSchema(messagePageSchema)

export const messageCreateApiSchema = createApiDataSchema(messageCreateResultSchema)

export const messageDeleteApiSchema = createApiDataSchema(messageDeleteResultSchema)
