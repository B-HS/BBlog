import { z } from 'zod'
import { ApiError } from '@lib/api/api-error'
import { apiErrorBodySchema, apiErrorCodeSchema, type ApiErrorCode } from '@lib/api/api-response.schema'
import { HTTP_STATUS } from '@lib/api/http-status.constant'

const API_ERROR_CODE_BY_STATUS: Partial<Record<number, ApiErrorCode>> = {
    [HTTP_STATUS.BAD_REQUEST]: 'VALIDATION_ERROR',
    [HTTP_STATUS.UNAUTHORIZED]: 'UNAUTHORIZED',
    [HTTP_STATUS.FORBIDDEN]: 'FORBIDDEN',
    [HTTP_STATUS.NOT_FOUND]: 'NOT_FOUND',
    [HTTP_STATUS.CONFLICT]: 'BLOG_POST_CONFLICT',
}

const readJsonBody = async (response: Response): Promise<unknown> => {
    try {
        return await response.json()
    } catch {
        return undefined
    }
}

const readErrorCode = (body: unknown, status: number) => {
    const fallbackCode = API_ERROR_CODE_BY_STATUS[status] ?? 'INTERNAL_ERROR'
    const parsed = apiErrorBodySchema.safeParse(body)
    if (!parsed.success) return fallbackCode
    if (Array.isArray(parsed.data.error)) return 'VALIDATION_ERROR'

    const code = apiErrorCodeSchema.safeParse(parsed.data.error.code)
    return code.success ? code.data : fallbackCode
}

export const parseApiResponse = async <Schema extends z.ZodType>(response: Response, schema: Schema) => {
    const body = await readJsonBody(response)
    if (!response.ok) throw new ApiError(readErrorCode(body, response.status), response.status)

    const parsed = schema.safeParse(body)
    if (parsed.success) return parsed.data

    console.error(`[api] ${response.url} 응답이 계약과 다릅니다\n${z.prettifyError(parsed.error)}`)
    throw new ApiError('INTERNAL_ERROR', HTTP_STATUS.INTERNAL_SERVER_ERROR)
}
