import { z } from 'zod'
import { countSchema, createApiDataSchema, entityIdSchema } from '@lib/api/api-response.schema'

export const tagItemSchema = z.object({ tagId: entityIdSchema, tag: z.string(), postCount: countSchema })

export type TagItem = z.infer<typeof tagItemSchema>

export const tagCreateRequestSchema = z.object({ tag: z.string() })

export type TagCreateRequest = z.infer<typeof tagCreateRequestSchema>

export const tagCreateResultSchema = tagItemSchema.omit({ postCount: true })

export type TagCreateResult = z.infer<typeof tagCreateResultSchema>

export const tagListApiSchema = createApiDataSchema(z.object({ tags: z.array(tagItemSchema) })).transform(({ tags }) => tags)

export const tagCreateApiSchema = createApiDataSchema(tagCreateResultSchema)
