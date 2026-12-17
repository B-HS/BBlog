import type { Metadata } from 'next'
import { getAdminSiteSettings } from '@entities/site-settings'
import { requireEditorAdmin } from '@widgets/editor/require-editor-admin'
import { SiteSettingsForm } from '@widgets/site-settings/site-settings-form.client'

export const metadata: Metadata = { title: '사이트 설정', robots: { index: false, follow: false } }

const SettingsPage = async () => {
    await requireEditorAdmin()
    const siteSettings = await getAdminSiteSettings()

    return <SiteSettingsForm initial={siteSettings} />
}

export default SettingsPage
