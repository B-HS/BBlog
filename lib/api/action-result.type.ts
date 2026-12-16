import type { ApiFailureCode } from '@lib/api/api-response.schema'

export type ActionResult<Data> = { ok: true; data: Data } | { ok: false; code: ApiFailureCode; status: number }
