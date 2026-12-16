'use client'

import { clientFetch } from '@lib/api/client-fetch'
import { adminSiteLinksApiSchema } from '@entities/site-link.schema'

export const fetchAdminSiteLinks = async () => clientFetch('/api/blog/admin/site-links', adminSiteLinksApiSchema)
