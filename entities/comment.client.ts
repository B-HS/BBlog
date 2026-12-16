'use client'

import { queryOptions } from '@tanstack/react-query'
import { clientFetch } from '@lib/api/client-fetch'
import { createSearchParams } from '@lib/api/create-search-params'
import { QUERY_KEY } from '@lib/query/query-key'
import { commentListApiSchema } from '@entities/comment.schema'

export const viewerCommentsQueryOptions = (postId: number) =>
    queryOptions({
        queryKey: QUERY_KEY.VIEWER.COMMENTS(postId),
        queryFn: () => clientFetch('/api/blog/comments', commentListApiSchema, { query: createSearchParams({ postId }) }),
    })
