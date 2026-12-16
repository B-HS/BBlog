'use server'

import { runViewerAction } from '@lib/api/run-viewer-action'
import { CACHE_TAG } from '@lib/cache/cache-tag'
import { categoryCreateApiSchema, categoryCreateRequestSchema } from '@entities/category.schema'

export const createCategoryAction = async (category: string) =>
    runViewerAction({
        input: { category },
        inputSchema: categoryCreateRequestSchema,
        request: (body) => ({ method: 'POST', path: '/api/blog/categories', body }),
        responseSchema: categoryCreateApiSchema,
        invalidate: () => [CACHE_TAG.CATEGORIES],
    })
