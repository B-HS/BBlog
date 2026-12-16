import 'server-only'
import { createSearchParams } from '@lib/api/create-search-params'
import { fetchPublicOrNull } from '@lib/api/server-fetch'
import { CACHE_TAG } from '@lib/cache/cache-tag'
import { commentListApiSchema } from '@entities/comment.schema'

export const getCommentList = async (postId: number) => {
    const comments = await fetchPublicOrNull('/api/blog/comments', commentListApiSchema, {
        query: createSearchParams({ postId }),
        tags: [CACHE_TAG.COMMENTS(postId)],
    })

    return comments ?? []
}
