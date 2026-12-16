'use client'

import { queryOptions } from '@tanstack/react-query'
import { clientFetch } from '@lib/api/client-fetch'
import { QUERY_KEY } from '@lib/query/query-key'
import { adminPostCountsApiSchema, postEditorApiSchema } from '@entities/post-admin.schema'

export const adminPostCountsQueryOptions = () =>
    queryOptions({
        queryKey: QUERY_KEY.VIEWER.ADMIN_POST_COUNTS,
        queryFn: () => clientFetch('/api/blog/admin/posts/counts', adminPostCountsApiSchema),
    })

export const fetchPostEditorState = async (postId: number) => clientFetch(`/api/blog/admin/posts/${postId}`, postEditorApiSchema)
