'use client'

import { queryOptions } from '@tanstack/react-query'
import { clientFetch } from '@lib/api/client-fetch'
import { createSearchParams } from '@lib/api/create-search-params'
import { QUERY_KEY } from '@lib/query/query-key'
import { MESSAGE_PAGE_PATH, MESSAGE_PAGE_SIZE } from '@entities/message.constant'
import { messagePageApiSchema } from '@entities/message.schema'

export const messagePageQueryOptions = (page: number) =>
    queryOptions({
        queryKey: QUERY_KEY.MESSAGE.PAGE(page),
        queryFn: () => clientFetch(MESSAGE_PAGE_PATH, messagePageApiSchema, { query: createSearchParams({ page, size: MESSAGE_PAGE_SIZE }) }),
    })
