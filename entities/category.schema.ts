import { z } from 'zod'
import { countSchema, createApiDataSchema, entityIdSchema } from '@lib/api/api-response.schema'

export const categoryItemSchema = z.object({
    categoryId: entityIdSchema,
    category: z.string(),
    isHide: z.literal(false),
    postCount: countSchema,
})

export type CategoryItem = z.infer<typeof categoryItemSchema>

export const categoryCreateRequestSchema = z.object({ category: z.string() })

export type CategoryCreateRequest = z.infer<typeof categoryCreateRequestSchema>

export const categoryCreateResultSchema = categoryItemSchema.omit({ postCount: true })

export type CategoryCreateResult = z.infer<typeof categoryCreateResultSchema>

export const categoryListApiSchema = createApiDataSchema(z.object({ categories: z.array(categoryItemSchema) })).transform(
    ({ categories }) => categories,
)

export const categoryCreateApiSchema = createApiDataSchema(categoryCreateResultSchema)
