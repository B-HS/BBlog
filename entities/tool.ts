import 'server-only'
import { unstable_rethrow } from 'next/navigation'
import { fetchPublic } from '@lib/api/server-fetch'
import { CACHE_TAG } from '@lib/cache/cache-tag'
import { siteToolListApiSchema } from '@entities/tool.schema'

export const getSiteTools = async () => {
    try {
        return await fetchPublic('/api/blog/tools', siteToolListApiSchema, { tags: [CACHE_TAG.TOOLS] })
    } catch (error) {
        unstable_rethrow(error)
        console.error('[tools] TOOLS 를 불러오지 못해 빈 목록으로 대신합니다', error)
        return []
    }
}
