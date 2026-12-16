'use server'

import { runViewerAction } from '@lib/api/run-viewer-action'
import { CACHE_TAG } from '@lib/cache/cache-tag'
import { tagCreateApiSchema, tagCreateRequestSchema } from '@entities/tag.schema'

export const createTagAction = async (tag: string) =>
    runViewerAction({
        input: { tag },
        inputSchema: tagCreateRequestSchema,
        request: (body) => ({ method: 'POST', path: '/api/blog/tags', body }),
        responseSchema: tagCreateApiSchema,
        invalidate: () => [CACHE_TAG.TAGS],
    })
