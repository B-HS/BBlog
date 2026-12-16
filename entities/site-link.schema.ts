import { z } from 'zod'
import { createApiDataSchema, entityIdSchema } from '@lib/api/api-response.schema'

export const SITE_LINK_SECTIONS = ['about', 'tools'] as const

export type SiteLinkSection = (typeof SITE_LINK_SECTIONS)[number]

export const SITE_LINK_ICONS = [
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

export const siteLinkIconSchema = z.enum(SITE_LINK_ICONS)

export type SiteLinkIcon = z.infer<typeof siteLinkIconSchema>

export const FALLBACK_SITE_LINK_ICON = 'link' satisfies SiteLinkIcon

export const SITE_LINK_LIMIT = { LABEL_MAX: 100, HREF_MAX: 500, PER_SECTION: 30 } as const

export const SITE_LINK_PROTOCOLS = { about: ['https:', 'mailto:'], tools: ['https:'] } as const satisfies Record<SiteLinkSection, readonly string[]>

export const MAILTO_PROTOCOL = 'mailto:'

const SITE_LINK_HREF_PROTOCOL = /^(https|mailto)$/

export const siteLinkSchema = z.object({
    id: entityIdSchema,
    slug: z.string(),
    label: z.string(),
    href: z.url({ protocol: SITE_LINK_HREF_PROTOCOL }),
    icon: siteLinkIconSchema.catch(FALLBACK_SITE_LINK_ICON),
    sortOrder: z.number().int(),
})

export type SiteLink = z.infer<typeof siteLinkSchema>

export const adminSiteLinkSchema = siteLinkSchema.extend({ isHide: z.boolean() })

export type AdminSiteLink = z.infer<typeof adminSiteLinkSchema>

export const siteLinksSchema = z.object({ about: z.array(siteLinkSchema), tools: z.array(siteLinkSchema) })

export type SiteLinks = z.infer<typeof siteLinksSchema>

export const adminSiteLinksSchema = z.object({
    about: z.array(adminSiteLinkSchema),
    tools: z.array(adminSiteLinkSchema),
    version: z.string(),
})

export type AdminSiteLinks = z.infer<typeof adminSiteLinksSchema>

export const siteLinkInputSchema = z.object({
    id: entityIdSchema.nullable(),
    label: z.string().trim().min(1).max(SITE_LINK_LIMIT.LABEL_MAX),
    href: z.url({ protocol: SITE_LINK_HREF_PROTOCOL }).max(SITE_LINK_LIMIT.HREF_MAX),
    icon: siteLinkIconSchema,
    isHide: z.boolean(),
})

export type SiteLinkInput = z.infer<typeof siteLinkInputSchema>

export const siteLinksSaveRequestSchema = z.object({
    version: z.string(),
    about: z.array(siteLinkInputSchema).max(SITE_LINK_LIMIT.PER_SECTION),
    tools: z
        .array(siteLinkInputSchema.extend({ href: siteLinkInputSchema.shape.href.refine((href) => !href.startsWith(MAILTO_PROTOCOL)) }))
        .max(SITE_LINK_LIMIT.PER_SECTION),
})

export type SiteLinksSaveRequest = z.infer<typeof siteLinksSaveRequestSchema>

export const siteLinksApiSchema = createApiDataSchema(siteLinksSchema)

export const adminSiteLinksApiSchema = createApiDataSchema(adminSiteLinksSchema)
