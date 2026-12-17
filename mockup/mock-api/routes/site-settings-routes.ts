import { createHash } from 'node:crypto'
import { requireAdminUser } from '../auth/mock-session'
import { rootBody } from '../contract/contract-target'
import { createMockApiError } from '../http/mock-api-error'
import { successResult } from '../http/mock-result'
import { jsonRoute, type MockRouteContext } from '../http/mock-route'
import { parseInput, readJsonBody } from '../http/request-input'
import { siteSettingsSaveSchema } from '../http/request-schema'
import type { MockData } from '../state/mock-data.type'
import { getMockData, updateMockData } from '../state/mock-store'
import { buildSavedSiteLinks, listPublic, sortLinks, toAdminLink, toLinkVersionRows } from './site-link-routes'

const createSettingsVersion = ({ siteProfile, siteLinks }: Pick<MockData, 'siteProfile' | 'siteLinks'>) =>
    createHash('sha256')
        .update(JSON.stringify([siteProfile, toLinkVersionRows(siteLinks)]))
        .digest('hex')

const createAdminSettingsView = () => {
    const data = getMockData()
    const listSection = (section: 'about' | 'tools') => sortLinks(data.siteLinks.filter((link) => link.section === section)).map(toAdminLink)

    return { version: createSettingsVersion(data), profile: data.siteProfile, about: listSection('about'), tools: listSection('tools') }
}

const listSiteSettings = () => successResult({ profile: getMockData().siteProfile, about: listPublic('about'), tools: listPublic('tools') })

const getAdminSiteSettings = ({ viewer }: MockRouteContext) => {
    requireAdminUser(viewer)

    return successResult(createAdminSettingsView())
}

const saveSiteSettings = async ({ viewer, request }: MockRouteContext) => {
    requireAdminUser(viewer)
    const input = parseInput(siteSettingsSaveSchema, await readJsonBody(request))
    const data = getMockData()
    if (input.version !== createSettingsVersion(data)) throw createMockApiError('BLOG_SITE_LINK_CONFLICT')

    const siteLinks = buildSavedSiteLinks(input, data.siteLinks)
    updateMockData((current) => ({ ...current, siteProfile: input.profile, siteLinks }))

    return successResult(createAdminSettingsView())
}

export const SITE_SETTINGS_ROUTES = [
    jsonRoute('GET', '/api/blog/site-settings', [rootBody('siteSettingsApiSchema')], listSiteSettings),
    jsonRoute('GET', '/api/blog/admin/site-settings', [rootBody('adminSiteSettingsApiSchema')], getAdminSiteSettings),
    jsonRoute('PUT', '/api/blog/admin/site-settings', [rootBody('adminSiteSettingsApiSchema')], saveSiteSettings),
]
