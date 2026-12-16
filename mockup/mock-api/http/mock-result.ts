import type { MockApiError } from './mock-api-error'

export type MockHeaderEntry = readonly [name: string, value: string]

export type MockJsonResult = { status: number; body: unknown; headers?: readonly MockHeaderEntry[] }

const HTTP_OK = 200

export const successResult = <Data>(data: Data): MockJsonResult => ({ status: HTTP_OK, body: { success: true, data } })

export const paginatedResult = <Item>(
    data: readonly Item[],
    { page, limit, total }: { page: number; limit: number; total: number },
): MockJsonResult => ({
    status: HTTP_OK,
    body: { success: true, data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } },
})

export const plainResult = (body: unknown, headers: readonly MockHeaderEntry[] = [], status = HTTP_OK): MockJsonResult => ({ status, body, headers })

export const errorResult = (error: MockApiError): MockJsonResult => {
    if (error.validation) return { status: error.status, body: { success: false, data: error.validation.data, error: error.validation.issues } }

    return { status: error.status, body: { success: false, error: { code: error.code, message: error.message } } }
}
