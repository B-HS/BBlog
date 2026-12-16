import 'server-only'
import { createSearchParams } from '@lib/api/create-search-params'
import { fetchPublic } from '@lib/api/server-fetch'
import { CACHE_TAG } from '@lib/cache/cache-tag'
import { MESSAGE_PAGE_PATH, MESSAGE_PAGE_SIZE } from '@entities/message.constant'
import { messagePageApiSchema } from '@entities/message.schema'

export const getMessagePage = async (page: number) =>
    fetchPublic(MESSAGE_PAGE_PATH, messagePageApiSchema, {
        query: createSearchParams({ page, size: MESSAGE_PAGE_SIZE }),
        tags: [CACHE_TAG.LOGS],
    })
