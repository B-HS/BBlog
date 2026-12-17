'use server'

import { runViewerAction } from '@lib/api/run-viewer-action'
import { CACHE_TAG } from '@lib/cache/cache-tag'
import { adminSiteSettingsApiSchema, siteSettingsSaveRequestSchema, type SiteSettingsSaveRequest } from '@entities/site-settings.schema'

export const saveSiteSettingsAction = async (input: SiteSettingsSaveRequest) =>
    runViewerAction({
        input,
        inputSchema: siteSettingsSaveRequestSchema,
        request: (body) => ({ method: 'PUT', path: '/api/blog/admin/site-settings', body }),
        responseSchema: adminSiteSettingsApiSchema,
        invalidate: () => [CACHE_TAG.SITE_SETTINGS],
    })
