import type { z } from 'zod'
import { createMockApiError } from './mock-api-error'

const MALFORMED_JSON_ISSUE = { code: 'custom', message: 'Malformed JSON in request body', path: [] }

export const readJsonBody = async (request: Request) => {
    const text = await request.text()
    if (!text) return undefined

    try {
        const parsed: unknown = JSON.parse(text)
        return parsed
    } catch {
        throw createMockApiError('VALIDATION_ERROR', { data: text, issues: [MALFORMED_JSON_ISSUE] })
    }
}

export const readQuery = (url: URL) =>
    Object.fromEntries(
        [...new Set(url.searchParams.keys())].map((key) => {
            const values = url.searchParams.getAll(key)
            return [key, values.length > 1 ? values : values[0]]
        }),
    )

export const parseInput = <Schema extends z.ZodType>(schema: Schema, value: unknown) => {
    const result = schema.safeParse(value)
    if (result.success) return result.data

    throw createMockApiError('VALIDATION_ERROR', { data: value, issues: result.error.issues })
}
