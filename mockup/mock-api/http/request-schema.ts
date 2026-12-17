import { z } from 'zod'
import { POST_LIST_STATUSES } from '../domain/post-status'

const POST_LIST_LIMIT_MAX = 100
const POST_LIST_LIMIT_DEFAULT = 20
const KEYWORD_MAX_LENGTH = 100
const TAG_IDS_QUERY_MAX_COUNT = 10
const TAG_IDS_SEPARATOR = ','
const FEED_LIMIT_MAX = 5000
const POST_TITLE_MAX_LENGTH = 255
const POST_DESCRIPTION_MAX_LENGTH = 300_000
const POST_TAG_IDS_MAX_COUNT = 50
const COMMENT_MAX_LENGTH = 5000
const MESSAGE_MAX_LENGTH = 10000
const NAME_MAX_LENGTH = 255
const MESSAGE_PAGE_SIZE_MAX = 100
const MESSAGE_PAGE_SIZE_DEFAULT = 20

const booleanQuerySchema = z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional()

const tagIdsQuerySchema = z
    .union([z.string(), z.array(z.string())])
    .transform((value) =>
        (Array.isArray(value) ? value : [value])
            .flatMap((part) => part.split(TAG_IDS_SEPARATOR))
            .map((part) => part.trim())
            .filter((part) => part.length > 0)
            .map(Number),
    )
    .pipe(z.array(z.number().int().positive()).max(TAG_IDS_QUERY_MAX_COUNT))

const positiveIntSchema = z.number().int().positive()

export const postListQuerySchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(POST_LIST_LIMIT_MAX).default(POST_LIST_LIMIT_DEFAULT),
    view: z.enum(['full', 'summary']).default('full'),
    keyword: z.string().trim().max(KEYWORD_MAX_LENGTH).optional(),
    categoryId: z.coerce.number().int().positive().optional(),
    tagId: z.coerce.number().int().positive().optional(),
    tagIds: tagIdsQuerySchema.optional(),
    tagMatch: z.enum(['any', 'all']).default('any'),
    isPublished: booleanQuerySchema,
    isHide: booleanQuerySchema,
    isNotice: booleanQuerySchema,
    status: z.enum(POST_LIST_STATUSES).optional(),
})

export type PostListQueryInput = z.infer<typeof postListQuerySchema>

export const postFeedQuerySchema = z.object({ limit: z.coerce.number().int().min(1).max(FEED_LIMIT_MAX).default(FEED_LIMIT_MAX) })

const postTitleSchema = z.string().max(POST_TITLE_MAX_LENGTH)
const postDescriptionSchema = z.string().max(POST_DESCRIPTION_MAX_LENGTH)
const postTagIdsSchema = z.array(positiveIntSchema).max(POST_TAG_IDS_MAX_COUNT)
const publishedAtSchema = z.iso
    .datetime({ offset: true })
    .transform((value) => new Date(value))
    .nullable()
    .optional()

export const postContentSchema = z.object({
    title: postTitleSchema,
    description: postDescriptionSchema,
    categoryId: positiveIntSchema.nullable(),
    tagIds: postTagIdsSchema,
    isNotice: z.boolean(),
    isHide: z.boolean(),
    isComment: z.boolean(),
})

export type PostContentInput = z.infer<typeof postContentSchema>

export const postCreateSchema = z.object({
    title: postTitleSchema.optional(),
    description: postDescriptionSchema.optional(),
    categoryId: positiveIntSchema.nullable().optional(),
    tagIds: postTagIdsSchema.default([]),
    isNotice: z.boolean().optional(),
    isHide: z.boolean().optional(),
    isComment: z.boolean().optional(),
    isPublished: z.boolean().default(false),
    publishedAt: publishedAtSchema,
})

export const postUpdateSchema = z.object({
    title: postTitleSchema.min(1).optional(),
    description: postDescriptionSchema.min(1).optional(),
    categoryId: positiveIntSchema.optional(),
    tagIds: postTagIdsSchema.optional(),
    isPublished: z.boolean().optional(),
    isHide: z.boolean().optional(),
    isNotice: z.boolean().optional(),
    isComment: z.boolean().optional(),
    publishedAt: publishedAtSchema,
    revision: z.string().optional(),
})

export type PostUpdateInput = z.infer<typeof postUpdateSchema>

export const postDraftSaveSchema = postContentSchema.extend({ revision: z.string(), force: z.boolean().default(false) })

export const postPublishSchema = z.object({
    content: postContentSchema,
    publishedAt: publishedAtSchema,
    revision: z.string(),
    force: z.boolean().default(false),
})

export const postUnpublishSchema = z.object({ content: postContentSchema, revision: z.string(), force: z.boolean().default(false) })

export const hideToggleSchema = z.object({ isHide: z.boolean() })

export const commentListQuerySchema = z.object({ postId: z.coerce.number().int().positive() })

export const commentCreateSchema = z.object({
    postId: positiveIntSchema,
    comment: z.string().min(1).max(COMMENT_MAX_LENGTH),
    isHide: z.boolean().default(false),
})

export const commentUpdateSchema = z.object({ comment: z.string().min(1).max(COMMENT_MAX_LENGTH).optional(), isHide: z.boolean().optional() })

export const categoryCreateSchema = z.object({ category: z.string().min(1).max(NAME_MAX_LENGTH) })

export const tagCreateSchema = z.object({ tag: z.string().min(1).max(NAME_MAX_LENGTH) })

export const messageListQuerySchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    size: z.coerce.number().int().min(1).max(MESSAGE_PAGE_SIZE_MAX).default(MESSAGE_PAGE_SIZE_DEFAULT),
})

export const messageCreateSchema = z.object({ body: z.string().min(1).max(MESSAGE_MAX_LENGTH), imageIds: z.array(z.uuid()).default([]) })

export const signInSocialSchema = z.object({ provider: z.string().min(1), callbackURL: z.string().optional() })

const SITE_LINK_ICONS = [
    'box',
    'mail',
    'flame',
    'calendar',
    'clover',
    'image',
    'file-text',
    'link',
    'globe',
    'wrench',
    'code',
    'terminal',
    'book-open',
    'database',
    'cloud',
    'music',
    'map',
    'shield',
    'briefcase',
    'scroll-text',
    'github',
    'paperclip',
] as const
const SITE_LINK_LABEL_MAX_LENGTH = 100
const SITE_LINK_HREF_MAX_LENGTH = 500
const SITE_LINKS_PER_SECTION_MAX = 30

const createSiteLinkInputSchema = (protocol: RegExp) =>
    z.object({
        id: z.number().int().positive().nullable(),
        label: z.string().trim().min(1).max(SITE_LINK_LABEL_MAX_LENGTH),
        href: z.url({ protocol }).max(SITE_LINK_HREF_MAX_LENGTH),
        icon: z.enum(SITE_LINK_ICONS),
        isHide: z.boolean(),
    })

export const siteLinksSaveSchema = z.object({
    version: z.string(),
    about: z.array(createSiteLinkInputSchema(/^(https|mailto)$/)).max(SITE_LINKS_PER_SECTION_MAX),
    tools: z.array(createSiteLinkInputSchema(/^https$/)).max(SITE_LINKS_PER_SECTION_MAX),
})

export type SiteLinkInput = z.infer<typeof siteLinksSaveSchema>['about'][number]

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const CONTROL_CHARACTER_PATTERN = /\p{Cc}/u
const SITE_PROFILE_LIMIT = { NAME: 100, HANDLE: 50, ROLE_LABEL: 100, TAGLINE: 200, LOG_BIO: 200, LOCATION: 100 } as const

const createProfileTextSchema = (min: number, max: number) =>
    z
        .string()
        .trim()
        .min(min)
        .max(max)
        .refine((value) => !CONTROL_CHARACTER_PATTERN.test(value))

const isRealDate = (value: string) => {
    const time = Date.parse(`${value}T00:00:00Z`)

    return DATE_ONLY_PATTERN.test(value) && !Number.isNaN(time) && new Date(time).toISOString().startsWith(value)
}

export const siteSettingsSaveSchema = siteLinksSaveSchema.extend({
    profile: z.object({
        name: createProfileTextSchema(1, SITE_PROFILE_LIMIT.NAME),
        handle: createProfileTextSchema(1, SITE_PROFILE_LIMIT.HANDLE),
        roleLabel: createProfileTextSchema(1, SITE_PROFILE_LIMIT.ROLE_LABEL),
        tagline: createProfileTextSchema(1, SITE_PROFILE_LIMIT.TAGLINE),
        logBio: createProfileTextSchema(0, SITE_PROFILE_LIMIT.LOG_BIO),
        startedOn: z.string().refine(isRealDate).nullable(),
        location: createProfileTextSchema(0, SITE_PROFILE_LIMIT.LOCATION),
    }),
})
