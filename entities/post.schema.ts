import { z } from 'zod'
import { countSchema, createApiDataSchema, createApiPageSchema, entityIdSchema, isoDateStringSchema } from '@lib/api/api-response.schema'

const POST_LIST_LIMIT_MAX = 100
const POST_LIST_KEYWORD_MAX_LENGTH = 100
const POST_LIST_TAG_IDS_PATTERN = /^[1-9]\d*(,[1-9]\d*){0,9}$/

export const POST_STATUSES = ['draft', 'scheduled', 'published'] as const

export const postStatusSchema = z.enum(POST_STATUSES)

export type PostStatus = z.infer<typeof postStatusSchema>

export const postTagRefSchema = z.object({ tagId: entityIdSchema, tag: z.string() })

export type PostTagRef = z.infer<typeof postTagRefSchema>

export const postFlagsSchema = z.object({ isNotice: z.boolean(), isHide: z.boolean(), isComment: z.boolean() })

export type PostFlags = z.infer<typeof postFlagsSchema>

export const postImageMetaSchema = z.object({ url: z.string(), width: z.number().int().positive(), height: z.number().int().positive() })

export type PostImageMeta = z.infer<typeof postImageMetaSchema>

export const postListItemSchema = postFlagsSchema.extend({
    postId: entityIdSchema,
    categoryId: entityIdSchema.nullable(),
    categoryName: z.string().nullable(),
    title: z.string(),
    excerpt: z.string(),
    readingMinutes: z.number().int().positive(),
    commentCount: countSchema,
    createdAt: isoDateStringSchema,
    updatedAt: isoDateStringSchema,
    publishedAt: isoDateStringSchema.nullable(),
    status: postStatusSchema,
    hasDraft: z.boolean(),
    views: countSchema,
    isPublished: z.boolean(),
    tags: z.array(postTagRefSchema),
})

export type PostListItem = z.infer<typeof postListItemSchema>

export const postListItemFullSchema = postListItemSchema.extend({ description: z.string() })

export type PostListItemFull = z.infer<typeof postListItemFullSchema>

export const postDetailSchema = postListItemSchema.extend({ description: z.string(), images: z.array(postImageMetaSchema) })

export type PostDetail = z.infer<typeof postDetailSchema>

export const adjacentPostSchema = z.object({
    postId: entityIdSchema,
    title: z.string(),
    categoryId: entityIdSchema.nullable(),
    categoryName: z.string().nullable(),
    publishedAt: isoDateStringSchema,
})

export type AdjacentPost = z.infer<typeof adjacentPostSchema>

export const postDetailResponseSchema = z.object({ post: postDetailSchema, prev: adjacentPostSchema.nullable(), next: adjacentPostSchema.nullable() })

export type PostDetailResponse = z.infer<typeof postDetailResponseSchema>

export const feedPostSchema = postListItemSchema
    .pick({ postId: true, title: true, excerpt: true, categoryId: true, categoryName: true, tags: true, updatedAt: true })
    .extend({ publishedAt: isoDateStringSchema })

export type FeedPost = z.infer<typeof feedPostSchema>

export const POST_LIST_STATUSES = ['all', 'published', 'scheduled', 'draft', 'hidden', 'revising'] as const

export const postListStatusSchema = z.enum(POST_LIST_STATUSES)

export type PostListStatus = z.infer<typeof postListStatusSchema>

const booleanQueryValueSchema = z.enum(['true', 'false'])

export const postListQuerySchema = z.object({
    page: z.number().int().positive().optional(),
    limit: z.number().int().min(1).max(POST_LIST_LIMIT_MAX).optional(),
    view: z.enum(['full', 'summary']).optional(),
    keyword: z.string().trim().min(1).max(POST_LIST_KEYWORD_MAX_LENGTH).optional(),
    categoryId: entityIdSchema.optional(),
    tagId: entityIdSchema.optional(),
    tagIds: z.string().regex(POST_LIST_TAG_IDS_PATTERN).optional(),
    tagMatch: z.enum(['any', 'all']).optional(),
    isNotice: booleanQueryValueSchema.optional(),
    isPublished: booleanQueryValueSchema.optional(),
    isHide: booleanQueryValueSchema.optional(),
    status: postListStatusSchema.optional(),
})

export type PostListQuery = z.infer<typeof postListQuerySchema>

export const postListApiSchema = createApiPageSchema(postListItemSchema)

export const postDetailApiSchema = createApiDataSchema(postDetailResponseSchema)

export const postFeedApiSchema = createApiDataSchema(z.object({ posts: z.array(feedPostSchema) })).transform(({ posts }) => posts)
