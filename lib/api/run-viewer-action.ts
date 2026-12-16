import 'server-only'
import { updateTag } from 'next/cache'
import { unstable_rethrow } from 'next/navigation'
import type { z } from 'zod'
import type { ActionResult } from '@lib/api/action-result.type'
import { ApiError } from '@lib/api/api-error'
import type { ApiRequestInit } from '@lib/api/create-request-init'
import { HTTP_STATUS } from '@lib/api/http-status.constant'
import { parseApiResponse } from '@lib/api/parse-api-response'
import { requestAsViewer } from '@lib/api/viewer-fetch'

type ViewerActionRequest = Required<Pick<ApiRequestInit, 'method'>> & Pick<ApiRequestInit, 'body'> & { path: string }

type ViewerAction<InputSchema extends z.ZodType, ResponseSchema extends z.ZodType> = {
    input: unknown
    inputSchema: InputSchema
    request: (input: z.output<InputSchema>) => ViewerActionRequest
    responseSchema: ResponseSchema
    invalidate: (input: z.output<InputSchema>, data: z.output<ResponseSchema>) => readonly string[]
}

export const runViewerAction = async <InputSchema extends z.ZodType, ResponseSchema extends z.ZodType>({
    input,
    inputSchema,
    request,
    responseSchema,
    invalidate,
}: ViewerAction<InputSchema, ResponseSchema>): Promise<ActionResult<z.output<ResponseSchema>>> => {
    const parsedInput = inputSchema.safeParse(input)
    if (!parsedInput.success) return { ok: false, code: 'VALIDATION_ERROR', status: HTTP_STATUS.BAD_REQUEST }

    try {
        const { path, ...init } = request(parsedInput.data)
        const response = await requestAsViewer(path, init)
        const data = await parseApiResponse(response, responseSchema)
        invalidate(parsedInput.data, data).forEach((tag) => updateTag(tag))

        return { ok: true, data }
    } catch (error) {
        unstable_rethrow(error)
        if (error instanceof ApiError) return { ok: false, code: error.code, status: error.status }
        if (error instanceof TypeError) return { ok: false, code: 'NETWORK', status: HTTP_STATUS.NETWORK_FAILURE }

        console.error('[action] 예상하지 못한 오류', error)
        return { ok: false, code: 'INTERNAL_ERROR', status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    }
}
