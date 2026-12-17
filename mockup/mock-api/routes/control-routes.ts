import { z } from 'zod'
import { MOCK_VIEWERS } from '@lib/mock/variant.constant'
import { createViewerCookieHeader } from '../auth/mock-session'
import { MOCK_APP_ORIGIN, MOCK_LOCAL_ORIGIN_PATTERN } from '../mock-api.constant'
import { derivePostStatus } from '../domain/post-status'
import { findPostDraft } from '../domain/post-view'
import { plainResult } from '../http/mock-result'
import { jsonRoute, rawRoute, type MockRouteContext } from '../http/mock-route'
import { parseInput, readQuery } from '../http/request-input'
import { MOCK_POST_ID } from '../seed/mock-seed.constant'
import { advanceMockClock, describeMockClock, getMockNow, resetMockClock, setMockNow } from '../state/mock-clock'
import { addMockFault, clearMockFaults, listMockFaults } from '../state/mock-faults'
import { getMockData, resetMockData } from '../state/mock-store'

const HTTP_FOUND = 302
const FAULT_TIMES_DEFAULT = 1
const FAULT_STATUS_MIN = 400
const FAULT_STATUS_MAX = 599
const FAULT_DELAY_MAX_MS = 120_000

const viewerQuerySchema = z.object({ as: z.enum(MOCK_VIEWERS), next: z.string().optional() })

const clockQuerySchema = z.object({
    now: z.iso.datetime({ offset: true }).optional(),
    advance: z.coerce.number().int().optional(),
    reset: z.string().optional(),
})

const faultQuerySchema = z.object({
    path: z.string().startsWith('/').optional(),
    status: z.coerce.number().int().min(FAULT_STATUS_MIN).max(FAULT_STATUS_MAX).optional(),
    delay: z.coerce.number().int().min(0).max(FAULT_DELAY_MAX_MS).default(0),
    times: z.coerce.number().int().min(0).default(FAULT_TIMES_DEFAULT),
    method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']).optional(),
    clear: z.string().optional(),
})

const resetQuerySchema = z.object({ dataset: z.enum(['default', 'empty']).default('default') })

const toRedirectTarget = (next: string) => {
    const target = new URL(next, MOCK_APP_ORIGIN)

    return MOCK_LOCAL_ORIGIN_PATTERN.test(target.origin) ? target.href : MOCK_APP_ORIGIN
}

const setViewer = ({ url }: MockRouteContext) => {
    const { as: viewer, next } = parseInput(viewerQuerySchema, readQuery(url))
    const [cookieName, cookieValue] = createViewerCookieHeader(viewer)
    if (next === undefined) return Response.json({ viewer }, { headers: { [cookieName]: cookieValue } })

    return new Response(null, { status: HTTP_FOUND, headers: { [cookieName]: cookieValue, Location: toRedirectTarget(next) } })
}

const controlClock = ({ url }: MockRouteContext) => {
    const query = parseInput(clockQuerySchema, readQuery(url))
    if (query.reset !== undefined) resetMockClock()
    if (query.now) setMockNow(new Date(query.now))
    if (query.advance !== undefined) advanceMockClock(query.advance)

    return plainResult(describeMockClock())
}

const controlFaults = ({ url }: MockRouteContext) => {
    const query = parseInput(faultQuerySchema, readQuery(url))
    if (query.clear !== undefined) clearMockFaults()
    if (query.path) {
        addMockFault({
            path: query.path,
            method: query.method ?? null,
            status: query.status ?? null,
            delayMs: query.delay,
            remaining: query.times === 0 ? null : query.times,
        })
    }

    return plainResult({ faults: listMockFaults() })
}

const resetState = ({ url }: MockRouteContext) => {
    const { dataset } = parseInput(resetQuerySchema, readQuery(url))
    resetMockClock()
    clearMockFaults()
    resetMockData(dataset)

    return plainResult({ dataset, clock: describeMockClock() })
}

const describeState = () => {
    const data = getMockData()
    const now = getMockNow()

    return plainResult({
        dataset: data.dataset,
        clock: describeMockClock(),
        faults: listMockFaults(),
        specialPostIds: MOCK_POST_ID,
        counts: {
            posts: data.posts.length,
            drafts: data.drafts.length,
            comments: data.comments.length,
            categories: data.categories.length,
            tags: data.tags.length,
            messages: data.messages.length,
            images: data.images.length,
            siteLinks: data.siteLinks.length,
            siteProfile: data.siteProfile === null ? 0 : 1,
        },
        posts: data.posts
            .toSorted((a, b) => b.postId - a.postId)
            .map((post) => {
                const draft = findPostDraft(data, post.postId)
                return {
                    postId: post.postId,
                    title: post.title,
                    status: derivePostStatus(post, now),
                    isHide: post.isHide,
                    isNotice: post.isNotice,
                    publishedAt: post.publishedAt?.toISOString() ?? null,
                    revision: post.revision,
                    draft: draft ? { revision: draft.revision, baseRevision: draft.baseRevision, savedAt: draft.savedAt.toISOString() } : null,
                }
            }),
    })
}

export const CONTROL_ROUTES = [
    rawRoute('GET', '/__mock/viewer', setViewer),
    jsonRoute('GET', '/__mock/clock', [], controlClock),
    jsonRoute('GET', '/__mock/fail', [], controlFaults),
    jsonRoute('GET', '/__mock/reset', [], resetState),
    jsonRoute('GET', '/__mock/state', [], describeState),
]
