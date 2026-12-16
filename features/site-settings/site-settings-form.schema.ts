import { z } from 'zod'
import {
    MAILTO_PROTOCOL,
    SITE_LINK_LIMIT,
    SITE_LINK_SECTIONS,
    siteLinkIconSchema,
    siteLinkInputSchema,
    type AdminSiteLink,
    type AdminSiteLinks,
    type SiteLinkSection,
    type SiteLinksSaveRequest,
} from '@entities/site-link.schema'

export const SITE_SETTINGS_ERROR = {
    LABEL_EMPTY: '이름을 입력해 주세요.',
    LABEL_TOO_LONG: `이름은 ${SITE_LINK_LIMIT.LABEL_MAX}자까지 쓸 수 있습니다.`,
    HREF_EMPTY: '주소를 입력해 주세요.',
    HREF_TOO_LONG: `주소는 ${SITE_LINK_LIMIT.HREF_MAX}자까지 쓸 수 있습니다.`,
    HREF_INVALID: {
        about: 'https:// 또는 mailto: 로 시작하는 주소를 입력해 주세요.',
        tools: 'https:// 로 시작하는 주소를 입력해 주세요.',
    },
    SECTION_LIMIT: `한 구역에는 링크를 ${SITE_LINK_LIMIT.PER_SECTION}개까지 둘 수 있습니다. 몇 개를 삭제해 주세요.`,
} as const

const siteLinkRowSchema = z.object({
    linkId: z.number().nullable(),
    label: z.string(),
    href: z.string(),
    icon: siteLinkIconSchema,
    isHide: z.boolean(),
    isRemoved: z.boolean(),
})

export type SiteLinkRow = z.infer<typeof siteLinkRowSchema>

const readHrefError = (section: SiteLinkSection, href: string) => {
    if (!href) return SITE_SETTINGS_ERROR.HREF_EMPTY
    if (href.length > SITE_LINK_LIMIT.HREF_MAX) return SITE_SETTINGS_ERROR.HREF_TOO_LONG
    if (!siteLinkInputSchema.shape.href.safeParse(href).success) return SITE_SETTINGS_ERROR.HREF_INVALID[section]
    if (section === 'tools' && href.startsWith(MAILTO_PROTOCOL)) return SITE_SETTINGS_ERROR.HREF_INVALID[section]

    return null
}

const readLabelError = (label: string) => {
    if (!label) return SITE_SETTINGS_ERROR.LABEL_EMPTY
    if (label.length > SITE_LINK_LIMIT.LABEL_MAX) return SITE_SETTINGS_ERROR.LABEL_TOO_LONG

    return null
}

export const siteSettingsFormSchema = z
    .object({ about: z.array(siteLinkRowSchema), tools: z.array(siteLinkRowSchema) })
    .superRefine((values, context) => {
        SITE_LINK_SECTIONS.forEach((section) => {
            const rows = values[section]
            if (rows.filter((row) => !row.isRemoved).length > SITE_LINK_LIMIT.PER_SECTION)
                context.addIssue({ code: 'custom', path: [section], message: SITE_SETTINGS_ERROR.SECTION_LIMIT })

            rows.forEach((row, index) => {
                if (row.isRemoved) return

                const labelError = readLabelError(row.label.trim())
                if (labelError) context.addIssue({ code: 'custom', path: [section, index, 'label'], message: labelError })

                const hrefError = readHrefError(section, row.href.trim())
                if (hrefError) context.addIssue({ code: 'custom', path: [section, index, 'href'], message: hrefError })
            })
        })
    })

export type SiteSettingsFormValues = z.infer<typeof siteSettingsFormSchema>

const toRow = ({ id, label, href, icon, isHide }: AdminSiteLink): SiteLinkRow => ({ linkId: id, label, href, icon, isHide, isRemoved: false })

export const toSiteSettingsFormValues = ({ about, tools }: AdminSiteLinks): SiteSettingsFormValues => ({
    about: about.map(toRow),
    tools: tools.map(toRow),
})

const toInputs = (rows: readonly SiteLinkRow[]) =>
    rows
        .filter((row) => !row.isRemoved)
        .map((row) => ({ id: row.linkId, label: row.label.trim(), href: row.href.trim(), icon: row.icon, isHide: row.isHide }))

export const toSiteLinksSaveRequest = (values: SiteSettingsFormValues, version: string): SiteLinksSaveRequest => ({
    version,
    about: toInputs(values.about),
    tools: toInputs(values.tools),
})
