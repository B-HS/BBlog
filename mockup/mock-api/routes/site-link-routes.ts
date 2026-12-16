import { createHash, randomBytes } from 'node:crypto'
import { z } from 'zod'
import { requireAdminUser } from '../auth/mock-session'
import { localBody, rootBody } from '../contract/contract-target'
import { createMockApiError } from '../http/mock-api-error'
import { successResult } from '../http/mock-result'
import { jsonRoute, type MockRouteContext } from '../http/mock-route'
import { parseInput, readJsonBody } from '../http/request-input'
import { siteLinksSaveSchema, type SiteLinkInput } from '../http/request-schema'
import { MOCK_TOOL_SORT_STEP } from '../seed/mock-seed.constant'
import type { MockSiteLink, MockSiteLinkSection } from '../state/mock-data.type'
import { getMockData, updateMockData } from '../state/mock-store'

const SITE_LINK_SECTIONS = ['about', 'tools'] as const satisfies readonly MockSiteLinkSection[]
const SLUG_RANDOM_BYTES = 4

const siteToolListSchema = z.object({
    success: z.literal(true),
    data: z.object({
        tools: z.array(z.object({ id: z.number(), slug: z.string(), label: z.string(), href: z.string(), icon: z.string(), sortOrder: z.number() })),
    }),
})

const sortLinks = (links: readonly MockSiteLink[]) => links.toSorted((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)

const toPublicLink = ({ isHide: _isHide, section: _section, ...link }: MockSiteLink) => link

const toAdminLink = ({ section: _section, ...link }: MockSiteLink) => link

const listPublic = (section: MockSiteLinkSection) =>
    sortLinks(getMockData().siteLinks.filter((link) => link.section === section && !link.isHide)).map(toPublicLink)

const createVersion = (links: readonly MockSiteLink[]) =>
    createHash('sha256')
        .update(
            JSON.stringify(
                links
                    .toSorted((a, b) => a.id - b.id)
                    .map(({ id, section, label, href, icon, sortOrder, isHide }) => [id, section, label, href, icon, sortOrder, isHide]),
            ),
        )
        .digest('hex')

const createAdminView = () => {
    const links = getMockData().siteLinks
    const listSection = (section: MockSiteLinkSection) => sortLinks(links.filter((link) => link.section === section)).map(toAdminLink)

    return { about: listSection('about'), tools: listSection('tools'), version: createVersion(links) }
}

const listTools = () => successResult({ tools: listPublic('tools') })

const listSiteLinks = () => successResult({ about: listPublic('about'), tools: listPublic('tools') })

const getAdminSiteLinks = ({ viewer }: MockRouteContext) => {
    requireAdminUser(viewer)

    return successResult(createAdminView())
}

const toSavedLink = (
    section: MockSiteLinkSection,
    input: SiteLinkInput,
    index: number,
    existing: MockSiteLink | undefined,
    nextId: () => number,
): MockSiteLink => {
    const sortOrder = (index + 1) * MOCK_TOOL_SORT_STEP
    const fields = { section, label: input.label, href: input.href, icon: input.icon, sortOrder, isHide: input.isHide }
    if (existing) return { ...existing, ...fields }

    return { id: nextId(), slug: `${section}-${randomBytes(SLUG_RANDOM_BYTES).toString('hex')}`, ...fields }
}

const saveSiteLinks = async ({ viewer, request }: MockRouteContext) => {
    requireAdminUser(viewer)
    const input = parseInput(siteLinksSaveSchema, await readJsonBody(request))
    const current = getMockData().siteLinks
    if (input.version !== createVersion(current)) throw createMockApiError('BLOG_SITE_LINK_CONFLICT')

    const ids = SITE_LINK_SECTIONS.flatMap((section) => input[section].flatMap((link) => (link.id === null ? [] : [link.id])))
    if (new Set(ids).size !== ids.length)
        throw createMockApiError('VALIDATION_ERROR', { data: input, issues: [{ code: 'custom', message: 'duplicate id', path: [] }] })
    if (ids.some((id) => !current.some((link) => link.id === id))) throw createMockApiError('BLOG_SITE_LINK_CONFLICT')

    const startId = Math.max(0, ...current.map((link) => link.id))
    const issued = { count: 0 }
    const nextId = () => {
        issued.count += 1
        return startId + issued.count
    }
    const siteLinks = SITE_LINK_SECTIONS.flatMap((section) =>
        input[section].map((link, index) =>
            toSavedLink(
                section,
                link,
                index,
                current.find((existing) => existing.id === link.id),
                nextId,
            ),
        ),
    )
    updateMockData((data) => ({ ...data, siteLinks }))

    return successResult(createAdminView())
}

export const SITE_LINK_ROUTES = [
    jsonRoute('GET', '/api/blog/tools', [localBody('siteToolList', siteToolListSchema)], listTools),
    jsonRoute('GET', '/api/blog/site-links', [rootBody('siteLinksApiSchema')], listSiteLinks),
    jsonRoute('GET', '/api/blog/admin/site-links', [rootBody('adminSiteLinksApiSchema')], getAdminSiteLinks),
    jsonRoute('PUT', '/api/blog/admin/site-links', [rootBody('adminSiteLinksApiSchema')], saveSiteLinks),
]
