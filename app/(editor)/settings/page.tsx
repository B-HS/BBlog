import type { Metadata } from 'next'
import { getAdminSiteLinks } from '@entities/site-link'
import { requireEditorAdmin } from '@widgets/editor/require-editor-admin'
import { SiteSettingsForm } from '@widgets/site-settings/site-settings-form.client'

export const metadata: Metadata = { title: '사이트 설정', robots: { index: false, follow: false } }

const SettingsPage = async () => {
    await requireEditorAdmin()
    const siteLinks = await getAdminSiteLinks()

    return <SiteSettingsForm initial={siteLinks} />
}

export default SettingsPage
