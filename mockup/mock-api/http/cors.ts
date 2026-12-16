import { MOCK_LOCAL_ORIGIN_PATTERN } from '../mock-api.constant'

const HTTP_NO_CONTENT = 204
const PREFLIGHT_MAX_AGE_SECONDS = 600
const ALLOWED_METHODS = 'GET, POST, PUT, PATCH, DELETE, OPTIONS'
const DEFAULT_ALLOWED_HEADERS = 'Content-Type, Accept'

const readAllowedOrigin = (request: Request) => {
    const origin = request.headers.get('origin')

    return origin && MOCK_LOCAL_ORIGIN_PATTERN.test(origin) ? origin : null
}

export const applyCors = (response: Response, request: Request) => {
    const origin = readAllowedOrigin(request)
    if (!origin) return response

    const headers = new Headers(response.headers)
    headers.set('Access-Control-Allow-Origin', origin)
    headers.set('Access-Control-Allow-Credentials', 'true')
    headers.append('Vary', 'Origin')

    return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}

export const createPreflightResponse = (request: Request) =>
    applyCors(
        new Response(null, {
            status: HTTP_NO_CONTENT,
            headers: {
                'Access-Control-Allow-Methods': ALLOWED_METHODS,
                'Access-Control-Allow-Headers': request.headers.get('access-control-request-headers') ?? DEFAULT_ALLOWED_HEADERS,
                'Access-Control-Max-Age': String(PREFLIGHT_MAX_AGE_SECONDS),
            },
        }),
        request,
    )
