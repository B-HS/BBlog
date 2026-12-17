'use client'

import { clientFetch } from '@lib/api/client-fetch'
import { adminSiteSettingsApiSchema } from '@entities/site-settings.schema'

export const fetchAdminSiteSettings = async () => clientFetch('/api/blog/admin/site-settings', adminSiteSettingsApiSchema)
