import { z } from 'zod'

export const API_ERROR_CODES = [
    'VALIDATION_ERROR',
    'UNAUTHORIZED',
    'FORBIDDEN',
    'NOT_FOUND',
    'INTERNAL_ERROR',
    'BLOG_POST_NOT_FOUND',
    'BLOG_COMMENT_NOT_FOUND',
    'BLOG_CATEGORY_NOT_FOUND',
    'BLOG_IMAGE_TOO_LARGE',
    'BLOG_IMAGE_INVALID_TYPE',
    'BLOG_POST_CONFLICT',
    'BLOG_SITE_LINK_CONFLICT',
] as const

export const apiErrorCodeSchema = z.enum(API_ERROR_CODES)

export type ApiErrorCode = z.infer<typeof apiErrorCodeSchema>

export type ApiFailureCode = ApiErrorCode | 'NETWORK'

export const entityIdSchema = z.number().int().positive()

export const countSchema = z.number().int().nonnegative()

export const isoDateStringSchema = z.iso.datetime()

export type IsoDateString = z.infer<typeof isoDateStringSchema>

export const offsetIsoDateStringSchema = z.iso.datetime({ offset: true })

export const paginationSchema = z.object({
    page: z.number().int(),
    limit: z.number().int(),
    total: countSchema,
    totalPages: countSchema,
})

export type Paginated<Item> = { data: Item[]; pagination: z.infer<typeof paginationSchema> }

export const createApiDataSchema = <Data extends z.ZodType>(data: Data) =>
    z
        .object({ success: z.literal(true), data: z.unknown() })
        .transform((body) => body.data)
        .pipe(data)

export const createApiPageSchema = <Item extends z.ZodType>(item: Item) =>
    z
        .object({ success: z.literal(true), data: z.array(item), pagination: paginationSchema })
        .transform(({ data, pagination }) => ({ data, pagination }))

export const apiErrorBodySchema = z.object({
    error: z.union([z.object({ code: z.string() }), z.array(z.unknown())]),
})
