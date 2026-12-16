'use server'

import { runViewerAction } from '@lib/api/run-viewer-action'
import { CACHE_TAG } from '@lib/cache/cache-tag'
import { adminSiteLinksApiSchema, siteLinksSaveRequestSchema, type SiteLinksSaveRequest } from '@entities/site-link.schema'

export const saveSiteLinksAction = async (input: SiteLinksSaveRequest) =>
    runViewerAction({
        input,
        inputSchema: siteLinksSaveRequestSchema,
        request: (body) => ({ method: 'PUT', path: '/api/blog/admin/site-links', body }),
        responseSchema: adminSiteLinksApiSchema,
        invalidate: () => [CACHE_TAG.SITE_LINKS],
    })
