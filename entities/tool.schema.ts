import { z } from 'zod'
import { createApiDataSchema, entityIdSchema } from '@lib/api/api-response.schema'

export const SITE_TOOL_ICONS = [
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
] as const

export const siteToolIconSchema = z.enum(SITE_TOOL_ICONS)

export type SiteToolIcon = z.infer<typeof siteToolIconSchema>

const FALLBACK_SITE_TOOL_ICON = 'link' satisfies SiteToolIcon

const SITE_TOOL_HREF_PROTOCOL = /^https$/

export const siteToolSchema = z.object({
    id: entityIdSchema,
    slug: z.string(),
    label: z.string(),
    href: z.url({ protocol: SITE_TOOL_HREF_PROTOCOL }),
    icon: siteToolIconSchema.catch(FALLBACK_SITE_TOOL_ICON),
    sortOrder: z.number().int(),
})

export type SiteTool = z.infer<typeof siteToolSchema>

export const siteToolListApiSchema = createApiDataSchema(z.object({ tools: z.array(siteToolSchema) })).transform(({ tools }) => tools)
