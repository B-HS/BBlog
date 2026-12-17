import { z } from 'zod'
import { createApiDataSchema } from '@lib/api/api-response.schema'
import { adminSiteLinkSchema, MAILTO_PROTOCOL, SITE_LINK_LIMIT, siteLinkInputSchema, siteLinkSchema } from '@entities/site-link.schema'

export const SITE_PROFILE_LIMIT = {
    NAME_MAX: 100,
    HANDLE_MAX: 50,
    ROLE_LABEL_MAX: 100,
    TAGLINE_MAX: 200,
    LOG_BIO_MAX: 200,
    LOCATION_MAX: 100,
} as const

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const CONTROL_CHARACTER_PATTERN = /\p{Cc}/u

export const isDateOnlyString = (value: string) => {
    if (!DATE_ONLY_PATTERN.test(value)) return false

    const date = new Date(`${value}T00:00:00Z`)

    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

export const hasControlCharacter = (value: string) => CONTROL_CHARACTER_PATTERN.test(value)

const createProfileTextSchema = (min: number, max: number) =>
    z
        .string()
        .trim()
        .min(min)
        .max(max)
        .refine((value) => !hasControlCharacter(value))

export const siteProfileSchema = z.object({
    name: z.string(),
    handle: z.string(),
    roleLabel: z.string(),
    tagline: z.string(),
    logBio: z.string(),
    startedOn: z.string().refine(isDateOnlyString).nullable(),
    location: z.string(),
})

export type SiteProfile = z.infer<typeof siteProfileSchema>

export const siteProfileInputSchema = z.object({
    name: createProfileTextSchema(1, SITE_PROFILE_LIMIT.NAME_MAX),
    handle: createProfileTextSchema(1, SITE_PROFILE_LIMIT.HANDLE_MAX),
    roleLabel: createProfileTextSchema(1, SITE_PROFILE_LIMIT.ROLE_LABEL_MAX),
    tagline: createProfileTextSchema(1, SITE_PROFILE_LIMIT.TAGLINE_MAX),
    logBio: createProfileTextSchema(0, SITE_PROFILE_LIMIT.LOG_BIO_MAX),
    startedOn: z.string().refine(isDateOnlyString).nullable(),
    location: createProfileTextSchema(0, SITE_PROFILE_LIMIT.LOCATION_MAX),
})

export const siteSettingsApiSchema = createApiDataSchema(
    z.object({ profile: siteProfileSchema.nullable(), about: z.array(siteLinkSchema), tools: z.array(siteLinkSchema) }),
)

export const adminSiteSettingsSchema = z.object({
    version: z.string(),
    profile: siteProfileSchema.nullable(),
    about: z.array(adminSiteLinkSchema),
    tools: z.array(adminSiteLinkSchema),
})

export type AdminSiteSettings = z.infer<typeof adminSiteSettingsSchema>

export const adminSiteSettingsApiSchema = createApiDataSchema(adminSiteSettingsSchema)

export const siteSettingsSaveRequestSchema = z.object({
    version: z.string(),
    profile: siteProfileInputSchema,
    about: z.array(siteLinkInputSchema).max(SITE_LINK_LIMIT.PER_SECTION),
    tools: z
        .array(siteLinkInputSchema.extend({ href: siteLinkInputSchema.shape.href.refine((href) => !href.startsWith(MAILTO_PROTOCOL)) }))
        .max(SITE_LINK_LIMIT.PER_SECTION),
})

export type SiteSettingsSaveRequest = z.infer<typeof siteSettingsSaveRequestSchema>
