import { createHash, randomBytes } from 'node:crypto'
import { z } from 'zod'
import { requireAdminUser } from '../auth/mock-session'
import { localBody } from '../contract/contract-target'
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

const publicLinkSchema = z.object({ id: z.number(), slug: z.string(), label: z.string(), href: z.string(), icon: z.string(), sortOrder: z.number() })
const adminLinkSchema = publicLinkSchema.extend({ isHide: z.boolean() })

const siteToolListSchema = z.object({ success: z.literal(true), data: z.object({ tools: z.array(publicLinkSchema) }) })
const siteLinksSchema = z.object({ success: z.literal(true), data: z.object({ about: z.array(publicLinkSchema), tools: z.array(publicLinkSchema) }) })
const adminSiteLinksSchema = z.object({
    success: z.literal(true),
    data: z.object({ about: z.array(adminLinkSchema), tools: z.array(adminLinkSchema), version: z.string() }),
})

export const sortLinks = (links: readonly MockSiteLink[]) => links.toSorted((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)

export const toPublicLink = ({ isHide: _isHide, section: _section, ...link }: MockSiteLink) => link

export const toAdminLink = ({ section: _section, ...link }: MockSiteLink) => link

export const listPublic = (section: MockSiteLinkSection) =>
    sortLinks(getMockData().siteLinks.filter((link) => link.section === section && !link.isHide)).map(toPublicLink)

export const toLinkVersionRows = (links: readonly MockSiteLink[]) =>
    links
        .toSorted((a, b) => a.id - b.id)
        .map(({ id, section, label, href, icon, sortOrder, isHide }) => [id, section, label, href, icon, sortOrder, isHide])

const createVersion = (links: readonly MockSiteLink[]) =>
    createHash('sha256')
        .update(JSON.stringify(toLinkVersionRows(links)))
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

export const buildSavedSiteLinks = (input: Record<MockSiteLinkSection, readonly SiteLinkInput[]>, current: readonly MockSiteLink[]) => {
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

    return siteLinks
}

const saveSiteLinks = async ({ viewer, request }: MockRouteContext) => {
    requireAdminUser(viewer)
    const input = parseInput(siteLinksSaveSchema, await readJsonBody(request))
    const current = getMockData().siteLinks
    if (input.version !== createVersion(current)) throw createMockApiError('BLOG_SITE_LINK_CONFLICT')

    const siteLinks = buildSavedSiteLinks(input, current)
    updateMockData((data) => ({ ...data, siteLinks }))

    return successResult(createAdminView())
}

export const SITE_LINK_ROUTES = [
    jsonRoute('GET', '/api/blog/tools', [localBody('siteToolList', siteToolListSchema)], listTools),
    jsonRoute('GET', '/api/blog/site-links', [localBody('siteLinks', siteLinksSchema)], listSiteLinks),
    jsonRoute('GET', '/api/blog/admin/site-links', [localBody('adminSiteLinks', adminSiteLinksSchema)], getAdminSiteLinks),
    jsonRoute('PUT', '/api/blog/admin/site-links', [localBody('adminSiteLinks', adminSiteLinksSchema)], saveSiteLinks),
]
