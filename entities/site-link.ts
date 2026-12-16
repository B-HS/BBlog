import 'server-only'
import { unstable_rethrow } from 'next/navigation'
import { fetchPublic } from '@lib/api/server-fetch'
import { fetchAsViewer } from '@lib/api/viewer-fetch'
import { CACHE_TAG } from '@lib/cache/cache-tag'
import { adminSiteLinksApiSchema, siteLinksApiSchema, type SiteLinks } from '@entities/site-link.schema'

const EMPTY_SITE_LINKS: SiteLinks = { about: [], tools: [] }

export const getSiteLinks = async () => {
    try {
        return await fetchPublic('/api/blog/site-links', siteLinksApiSchema, { tags: [CACHE_TAG.SITE_LINKS] })
    } catch (error) {
        unstable_rethrow(error)
        console.error('[site-links] 사이트 링크를 불러오지 못해 빈 목록으로 대신합니다', error)
        return EMPTY_SITE_LINKS
    }
}

export const getAdminSiteLinks = async () => fetchAsViewer('/api/blog/admin/site-links', adminSiteLinksApiSchema)
