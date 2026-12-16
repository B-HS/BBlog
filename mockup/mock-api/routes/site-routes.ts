import { z } from 'zod'
import { createViewerCookieHeader, findSessionUser } from '../auth/mock-session'
import { localBody, rootBody } from '../contract/contract-target'
import { MOCK_APP_ORIGIN, MOCK_FIXTURE_PATH_PREFIX, MS_PER_DAY } from '../mock-api.constant'
import { plainResult, successResult } from '../http/mock-result'
import { jsonRoute, rawRoute, type MockRouteContext } from '../http/mock-route'
import { parseInput, readJsonBody } from '../http/request-input'
import { signInSocialSchema } from '../http/request-schema'
import { createImageResponse, serveFixtureFile } from '../assets/fixture-files'
import { getMockNow } from '../state/mock-clock'
import { getMockData } from '../state/mock-store'

const SESSION_LIFETIME_DAYS = 7
const SESSION_CREATED_AT = '2026-01-01T00:00:00.000Z'

const healthSchema = z.object({ status: z.literal('ok'), timestamp: z.iso.datetime() })
const signInResultSchema = z.object({ url: z.string(), redirect: z.literal(true) })
const signOutResultSchema = z.object({ success: z.literal(true) })

const listTools = () => {
    const tools = getMockData()
        .tools.filter((tool) => !tool.isHide)
        .toSorted((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
        .map(({ isHide: _isHide, ...tool }) => tool)

    return successResult({ tools })
}

const getSession = ({ viewer }: MockRouteContext) => {
    const user = findSessionUser(viewer)
    if (!user) return plainResult(null)

    const now = getMockNow()
    return plainResult({
        session: {
            id: `mock-session-${viewer}`,
            token: `mock-token-${viewer}`,
            userId: user.id,
            expiresAt: new Date(now.getTime() + SESSION_LIFETIME_DAYS * MS_PER_DAY).toISOString(),
            createdAt: SESSION_CREATED_AT,
            updatedAt: now.toISOString(),
            ipAddress: '127.0.0.1',
            userAgent: 'bblog-mock-api',
        },
        user: {
            ...user,
            emailVerified: true,
            createdAt: SESSION_CREATED_AT,
            updatedAt: SESSION_CREATED_AT,
            banned: false,
            banReason: null,
            banExpires: null,
        },
    })
}

const signInSocial = async ({ request }: MockRouteContext) => {
    const { callbackURL } = parseInput(signInSocialSchema, await readJsonBody(request))

    return plainResult({ url: callbackURL ?? MOCK_APP_ORIGIN, redirect: true }, [createViewerCookieHeader('user')])
}

const signOut = () => plainResult({ success: true }, [createViewerCookieHeader(null)])

const serveFixture = async ({ params }: MockRouteContext) => {
    const relativePath = params['*'] ?? ''
    const uploaded = getMockData().files.find((file) => file.path === `${MOCK_FIXTURE_PATH_PREFIX}${relativePath}`)
    if (uploaded) return createImageResponse(uploaded.bytes, uploaded.mimeType)

    return (
        (await serveFixtureFile(relativePath)) ??
        Response.json({ success: false, error: { code: 'NOT_FOUND', message: '요청한 리소스를 찾을 수 없습니다' } }, { status: 404 })
    )
}

export const SITE_ROUTES = [
    jsonRoute('GET', '/api/health', [localBody('health', healthSchema)], () => plainResult({ status: 'ok', timestamp: new Date().toISOString() })),
    jsonRoute('GET', '/api/blog/tools', [rootBody('siteToolListApiSchema')], listTools),
    jsonRoute('GET', '/api/auth/get-session', [rootBody('sessionSchema')], getSession),
    jsonRoute('POST', '/api/auth/sign-in/social', [localBody('signInSocial', signInResultSchema)], signInSocial),
    jsonRoute('POST', '/api/auth/sign-out', [localBody('signOut', signOutResultSchema)], signOut),
    rawRoute('GET', '/fixtures/*', serveFixture),
]
