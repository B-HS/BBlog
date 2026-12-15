import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import {
    MOCK_QUERY_KEY,
    MOCK_REQUEST_HEADER,
    MOCK_VIEWER_COOKIE,
    MOCK_VIEWER_COOKIE_MAX_AGE_SECONDS,
    toMockState,
    toMockViewer,
} from '@lib/mock/variant.constant'

export const proxy = (request: NextRequest) => {
    const { pathname, search, searchParams } = request.nextUrl
    const queryViewer = searchParams.get(MOCK_QUERY_KEY.VIEWER)
    const viewer = toMockViewer(queryViewer ?? request.cookies.get(MOCK_VIEWER_COOKIE)?.value)

    const requestHeaders = new Headers(request.headers)
    requestHeaders.set(MOCK_REQUEST_HEADER.VIEWER, viewer)
    requestHeaders.set(MOCK_REQUEST_HEADER.STATE, toMockState(searchParams.get(MOCK_QUERY_KEY.STATE)))
    requestHeaders.set(MOCK_REQUEST_HEADER.BLOCK, toMockState(searchParams.get(MOCK_QUERY_KEY.BLOCK)))
    requestHeaders.set(MOCK_REQUEST_HEADER.PATHNAME, pathname)
    requestHeaders.set(MOCK_REQUEST_HEADER.SEARCH, search)

    const response = NextResponse.next({ request: { headers: requestHeaders } })

    if (queryViewer !== null) {
        response.cookies.set({
            name: MOCK_VIEWER_COOKIE,
            value: viewer,
            path: '/',
            sameSite: 'lax',
            httpOnly: true,
            maxAge: MOCK_VIEWER_COOKIE_MAX_AGE_SECONDS,
        })
    }

    return response
}

export const config = {
    matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.[a-zA-Z0-9]+$).*)'],
}
