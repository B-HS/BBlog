import 'server-only'
import { cookies } from 'next/headers'
import type { z } from 'zod'
import { createApiUrl } from '@lib/api/api-url'
import { createRequestInit, type ApiRequestInit } from '@lib/api/create-request-init'
import { HTTP_STATUS } from '@lib/api/http-status.constant'
import { parseApiResponse } from '@lib/api/parse-api-response'

export const requestAsViewer = async (path: string, { query, ...init }: ApiRequestInit = {}) => {
    const cookieHeader = (await cookies()).toString()
    const requestInit = createRequestInit(init)
    if (cookieHeader) requestInit.headers.set('Cookie', cookieHeader)

    return fetch(createApiUrl(path, query), { ...requestInit, cache: 'no-store' })
}

export const fetchAsViewer = async <Schema extends z.ZodType>(path: string, schema: Schema, query?: URLSearchParams) =>
    parseApiResponse(await requestAsViewer(path, { query }), schema)

export const fetchAsViewerOrNull = async <Schema extends z.ZodType>(path: string, schema: Schema, query?: URLSearchParams) => {
    const response = await requestAsViewer(path, { query })
    if (response.status === HTTP_STATUS.NOT_FOUND) return null

    return parseApiResponse(response, schema)
}
