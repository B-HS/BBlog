import type { z } from 'zod'
import { ApiError } from '@lib/api/api-error'
import { createApiUrl } from '@lib/api/api-url'
import { createRequestInit, type ApiRequestInit } from '@lib/api/create-request-init'
import { HTTP_STATUS } from '@lib/api/http-status.constant'
import { parseApiResponse } from '@lib/api/parse-api-response'

export const sendBrowserRequest = async (url: string, init: RequestInit) => {
    try {
        return await fetch(url, init)
    } catch {
        throw new ApiError('NETWORK', HTTP_STATUS.NETWORK_FAILURE)
    }
}

export const clientFetch = async <Schema extends z.ZodType>(path: string, schema: Schema, { query, ...init }: ApiRequestInit = {}) => {
    const response = await sendBrowserRequest(createApiUrl(path, query), { ...createRequestInit(init), credentials: 'include' })

    return parseApiResponse(response, schema)
}
