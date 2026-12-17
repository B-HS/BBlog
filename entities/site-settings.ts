import 'server-only'
import { unstable_rethrow } from 'next/navigation'
import { fetchPublic } from '@lib/api/server-fetch'
import { fetchAsViewer } from '@lib/api/viewer-fetch'
import { CACHE_TAG } from '@lib/cache/cache-tag'
import { DEFAULT_SITE_PROFILE } from '@entities/owner.constant'
import { adminSiteSettingsApiSchema, siteSettingsApiSchema } from '@entities/site-settings.schema'

const GITHUB_ICON = 'github'

export const getSiteSettings = async () => {
    try {
        const { profile, about, tools } = await fetchPublic('/api/blog/site-settings', siteSettingsApiSchema, { tags: [CACHE_TAG.SITE_SETTINGS] })

        return { profile: profile ?? DEFAULT_SITE_PROFILE, about, tools, githubHref: about.find((link) => link.icon === GITHUB_ICON)?.href ?? null }
    } catch (error) {
        unstable_rethrow(error)
        console.error('[site-settings] 사이트 설정을 불러오지 못해 기본값으로 대신합니다', error)
        return { profile: DEFAULT_SITE_PROFILE, about: [], tools: [], githubHref: null }
    }
}

export type SiteSettings = Awaited<ReturnType<typeof getSiteSettings>>

export const getAdminSiteSettings = async () => fetchAsViewer('/api/blog/admin/site-settings', adminSiteSettingsApiSchema)
