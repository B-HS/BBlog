import { SESSION_BY_VIEWER } from '@entities/session.fixture'
import { toMockViewer, type MockViewer } from '@lib/mock/variant.constant'
import { MOCK_VIEWER_COOKIE, MOCK_VIEWER_COOKIE_MAX_AGE_SECONDS } from '../mock-api.constant'
import { createMockApiError } from '../http/mock-api-error'
import type { MockHeaderEntry } from '../http/mock-result'
import { toAbsoluteFixtureUrl } from '../seed/fixture-url'

const COOKIE_SEPARATOR = ';'
const COOKIE_PAIR_SEPARATOR = '='
const ADMIN_ROLE = 'admin'

export const readViewerCookie = (request: Request) => {
    const pair = (request.headers.get('cookie') ?? '')
        .split(COOKIE_SEPARATOR)
        .map((part) => part.trim())
        .find((part) => part.startsWith(`${MOCK_VIEWER_COOKIE}${COOKIE_PAIR_SEPARATOR}`))

    return toMockViewer(pair?.slice(MOCK_VIEWER_COOKIE.length + COOKIE_PAIR_SEPARATOR.length))
}

export const createViewerCookieHeader = (viewer: MockViewer | null): MockHeaderEntry => {
    if (viewer === null) return ['Set-Cookie', `${MOCK_VIEWER_COOKIE}=; Path=/; SameSite=Lax; HttpOnly; Max-Age=0`]

    return ['Set-Cookie', `${MOCK_VIEWER_COOKIE}=${viewer}; Path=/; SameSite=Lax; HttpOnly; Max-Age=${MOCK_VIEWER_COOKIE_MAX_AGE_SECONDS}`]
}

export const findSessionUser = (viewer: MockViewer) => {
    const session = SESSION_BY_VIEWER[viewer]
    if (!session) return null

    return { ...session.user, image: toAbsoluteFixtureUrl(session.user.image) }
}

export const requireSessionUser = (viewer: MockViewer) => {
    const user = findSessionUser(viewer)
    if (!user) throw createMockApiError('UNAUTHORIZED')

    return user
}

export const requireAdminUser = (viewer: MockViewer) => {
    const user = requireSessionUser(viewer)
    if (user.role !== ADMIN_ROLE) throw createMockApiError('FORBIDDEN')

    return user
}

export const isAdminViewer = (viewer: MockViewer) => findSessionUser(viewer)?.role === ADMIN_ROLE
