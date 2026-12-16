import type { ApiFailureCode } from '@lib/api/api-response.schema'

export class ApiError extends Error {
    readonly code: ApiFailureCode
    readonly status: number

    constructor(code: ApiFailureCode, status: number) {
        super(`${code} (${status})`)
        this.name = 'ApiError'
        this.code = code
        this.status = status
    }
}
