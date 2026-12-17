import { readViewerCookie } from './auth/mock-session'
import { checkContract, checkErrorContract } from './contract/contract-target'
import type { RootSchemaRegistry } from './contract/root-contract'
import { MOCK_CONTROL_PATH_PREFIX, MOCK_FIXTURE_PATH_PREFIX } from './mock-api.constant'
import { applyCors, createPreflightResponse } from './http/cors'
import { createMockApiError, createMockApiErrorForStatus, isMockApiError } from './http/mock-api-error'
import { errorResult, type MockJsonResult } from './http/mock-result'
import { matchRoutePattern, resolveContract, type MockJsonRoute, type MockRoute, type MockRouteContext } from './http/mock-route'
import { ADMIN_ROUTES } from './routes/admin-routes'
import { COMMENT_ROUTES } from './routes/comment-routes'
import { CONTROL_ROUTES } from './routes/control-routes'
import { IMAGE_ROUTES } from './routes/image-routes'
import { MESSAGE_ROUTES } from './routes/message-routes'
import { POST_ROUTES } from './routes/post-routes'
import { SITE_LINK_ROUTES } from './routes/site-link-routes'
import { SITE_SETTINGS_ROUTES } from './routes/site-settings-routes'
import { SITE_ROUTES } from './routes/site-routes'
import { TAXONOMY_ROUTES } from './routes/taxonomy-routes'
import { takeMockFault } from './state/mock-faults'

const MOCK_ROUTES: readonly MockRoute[] = [
    ...CONTROL_ROUTES,
    ...SITE_ROUTES,
    ...SITE_LINK_ROUTES,
    ...SITE_SETTINGS_ROUTES,
    ...POST_ROUTES,
    ...ADMIN_ROUTES,
    ...COMMENT_ROUTES,
    ...TAXONOMY_ROUTES,
    ...MESSAGE_ROUTES,
    ...IMAGE_ROUTES,
]

const HTTP_ERROR_MIN = 400
const HTTP_INTERNAL_SERVER_ERROR = 500
const PREFLIGHT_METHOD = 'OPTIONS'
const FAULT_HEADER = 'x-mock-fault'
const CONTRACT_VIOLATION_HEADER = 'x-mock-contract-violation'

const toJsonResponse = ({ status, body, headers = [] }: MockJsonResult, extraHeaders: readonly (readonly [string, string])[] = []) => {
    const responseHeaders = new Headers({ 'Content-Type': 'application/json; charset=utf-8' })
    ;[...headers, ...extraHeaders].forEach(([name, value]) => responseHeaders.append(name, value))

    return new Response(JSON.stringify(body), { status, headers: responseHeaders })
}

const findRoute = (method: string, pathname: string) =>
    MOCK_ROUTES.flatMap((route) => {
        if (route.method !== method) return []

        const params = matchRoutePattern(route.pattern, pathname)
        return params ? [{ route, params }] : []
    })[0] ?? null

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const runJsonRoute = async (route: MockJsonRoute, context: MockRouteContext) => {
    try {
        return await route.handle(context)
    } catch (error) {
        if (isMockApiError(error)) return errorResult(error)

        console.error(`[mock-api] ${context.request.method} ${context.url.pathname} 처리 중 오류`, error)
        return errorResult(createMockApiError('INTERNAL_ERROR'))
    }
}

const runRoute = async (registry: RootSchemaRegistry, route: MockRoute, context: MockRouteContext) => {
    if (route.kind === 'raw') {
        try {
            return await route.handle(context)
        } catch (error) {
            return toJsonResponse(errorResult(isMockApiError(error) ? error : createMockApiError('INTERNAL_ERROR')))
        }
    }

    const result = await runJsonRoute(route, context)
    const violations =
        result.status < HTTP_ERROR_MIN
            ? checkContract(registry, resolveContract(route, context.url), result.body)
            : checkErrorContract(registry, result.body)
    if (violations.length === 0) return toJsonResponse(result)

    const label = `${context.request.method} ${context.url.pathname}${context.url.search}`
    console.error(`[mock-api] 계약 위반 ${label}\n${violations.join('\n')}`)

    return toJsonResponse(
        {
            status: HTTP_INTERNAL_SERVER_ERROR,
            body: { success: false, error: { code: 'INTERNAL_ERROR', message: `[mock contract] ${violations.join(' | ')}` } },
        },
        [[CONTRACT_VIOLATION_HEADER, label]],
    )
}

const isFaultTarget = (pathname: string) => !pathname.startsWith(MOCK_CONTROL_PATH_PREFIX) && !pathname.startsWith(MOCK_FIXTURE_PATH_PREFIX)

export const createMockApiHandler = (registry: RootSchemaRegistry) => async (request: Request) => {
    if (request.method === PREFLIGHT_METHOD) return createPreflightResponse(request)

    const url = new URL(request.url)
    const fault = isFaultTarget(url.pathname) ? takeMockFault(request.method, url.pathname) : null
    if (fault && fault.delayMs > 0) await sleep(fault.delayMs)
    if (fault?.status)
        return applyCors(toJsonResponse(errorResult(createMockApiErrorForStatus(fault.status)), [[FAULT_HEADER, String(fault.id)]]), request)

    const matched = findRoute(request.method, url.pathname)
    if (!matched) return applyCors(toJsonResponse(errorResult(createMockApiError('NOT_FOUND'))), request)

    const response = await runRoute(registry, matched.route, { request, url, params: matched.params, viewer: readViewerCookie(request) })

    return applyCors(response, request)
}
