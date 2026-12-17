import { z } from 'zod'
import {
    MAILTO_PROTOCOL,
    SITE_LINK_LIMIT,
    SITE_LINK_SECTIONS,
    siteLinkIconSchema,
    siteLinkInputSchema,
    type AdminSiteLink,
    type SiteLinkSection,
} from '@entities/site-link.schema'
import { DEFAULT_SITE_PROFILE } from '@entities/owner.constant'
import {
    hasControlCharacter,
    isDateOnlyString,
    SITE_PROFILE_LIMIT,
    type AdminSiteSettings,
    type SiteProfile,
    type SiteSettingsSaveRequest,
} from '@entities/site-settings.schema'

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
    PROFILE_EMPTY: '값을 입력해 주세요.',
    PROFILE_TOO_LONG: (max: number) => `${max}자까지 쓸 수 있습니다.`,
    PROFILE_CONTROL_CHARACTER: '줄바꿈이나 제어 문자는 쓸 수 없습니다.',
    STARTED_ON_INVALID: '올바른 날짜를 고르거나 비워 주세요.',
} as const

const PROFILE_TEXT_RULES = {
    name: { min: 1, max: SITE_PROFILE_LIMIT.NAME_MAX },
    handle: { min: 1, max: SITE_PROFILE_LIMIT.HANDLE_MAX },
    roleLabel: { min: 1, max: SITE_PROFILE_LIMIT.ROLE_LABEL_MAX },
    tagline: { min: 1, max: SITE_PROFILE_LIMIT.TAGLINE_MAX },
    logBio: { min: 0, max: SITE_PROFILE_LIMIT.LOG_BIO_MAX },
    location: { min: 0, max: SITE_PROFILE_LIMIT.LOCATION_MAX },
} as const satisfies Record<Exclude<keyof SiteProfile, 'startedOn'>, { min: number; max: number }>

type SiteProfileTextField = keyof typeof PROFILE_TEXT_RULES

const SITE_PROFILE_TEXT_FIELDS = ['name', 'handle', 'roleLabel', 'tagline', 'logBio', 'location'] as const satisfies readonly SiteProfileTextField[]

const readProfileTextError = (field: SiteProfileTextField, value: string) => {
    const { min, max } = PROFILE_TEXT_RULES[field]
    if (value.length < min) return SITE_SETTINGS_ERROR.PROFILE_EMPTY
    if (value.length > max) return SITE_SETTINGS_ERROR.PROFILE_TOO_LONG(max)
    if (hasControlCharacter(value)) return SITE_SETTINGS_ERROR.PROFILE_CONTROL_CHARACTER

    return null
}

const siteProfileFormSchema = z.object({
    name: z.string(),
    handle: z.string(),
    roleLabel: z.string(),
    tagline: z.string(),
    logBio: z.string(),
    startedOn: z.string().nullable(),
    location: z.string(),
})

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
    .object({ profile: siteProfileFormSchema, about: z.array(siteLinkRowSchema), tools: z.array(siteLinkRowSchema) })
    .superRefine((values, context) => {
        SITE_PROFILE_TEXT_FIELDS.forEach((field) => {
            const error = readProfileTextError(field, values.profile[field].trim())
            if (error) context.addIssue({ code: 'custom', path: ['profile', field], message: error })
        })
        if (values.profile.startedOn !== null && !isDateOnlyString(values.profile.startedOn))
            context.addIssue({ code: 'custom', path: ['profile', 'startedOn'], message: SITE_SETTINGS_ERROR.STARTED_ON_INVALID })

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

export const toSiteSettingsFormValues = ({ profile, about, tools }: AdminSiteSettings): SiteSettingsFormValues => ({
    profile: profile ?? DEFAULT_SITE_PROFILE,
    about: about.map(toRow),
    tools: tools.map(toRow),
})

const toInputs = (rows: readonly SiteLinkRow[]) =>
    rows
        .filter((row) => !row.isRemoved)
        .map((row) => ({ id: row.linkId, label: row.label.trim(), href: row.href.trim(), icon: row.icon, isHide: row.isHide }))

export const toSiteSettingsSaveRequest = (values: SiteSettingsFormValues, version: string): SiteSettingsSaveRequest => ({
    version,
    profile: {
        name: values.profile.name.trim(),
        handle: values.profile.handle.trim(),
        roleLabel: values.profile.roleLabel.trim(),
        tagline: values.profile.tagline.trim(),
        logBio: values.profile.logBio.trim(),
        startedOn: values.profile.startedOn,
        location: values.profile.location.trim(),
    },
    about: toInputs(values.about),
    tools: toInputs(values.tools),
})
