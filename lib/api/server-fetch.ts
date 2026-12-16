import 'server-only'
import type { z } from 'zod'
import { createApiUrl } from '@lib/api/api-url'
import { HTTP_STATUS } from '@lib/api/http-status.constant'
import { parseApiResponse } from '@lib/api/parse-api-response'
import { PUBLIC_REVALIDATE_SECONDS } from '@lib/cache/revalidate.constant'

type PublicFetchOptions = {
    tags: readonly string[]
    query?: URLSearchParams
}

const requestPublic = (path: string, { tags, query }: PublicFetchOptions) =>
    fetch(createApiUrl(path, query), {
        headers: { Accept: 'application/json' },
        next: { revalidate: PUBLIC_REVALIDATE_SECONDS, tags: [...tags] },
    })

export const fetchPublic = async <Schema extends z.ZodType>(path: string, schema: Schema, options: PublicFetchOptions) =>
    parseApiResponse(await requestPublic(path, options), schema)

export const fetchPublicOrNull = async <Schema extends z.ZodType>(path: string, schema: Schema, options: PublicFetchOptions) => {
    const response = await requestPublic(path, options)
    if (response.status === HTTP_STATUS.NOT_FOUND) return null

    return parseApiResponse(response, schema)
}
