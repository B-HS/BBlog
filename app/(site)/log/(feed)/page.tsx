import { getMessagePage } from '@entities/message'
import { getSiteSettings } from '@entities/site-settings'
import { LOG_COUNT_UNIT, LOG_FIRST_PAGE } from '@features/log/log-feed.constant'
import { SiteMain } from '@lib/layout/site-main'
import { buildLogJsonLd } from '@lib/seo/json-ld/log-json-ld'
import { JsonLdScript } from '@lib/seo/json-ld-script'
import { buildLogMetadata } from '@lib/seo/log-metadata'
import { LogBoard } from '@widgets/log/log-board'
import { LogProfile } from '@widgets/log/log-profile'
import { PageBar } from '@widgets/page-bar/page-bar'

export const generateMetadata = async () => buildLogMetadata(LOG_FIRST_PAGE, await getSiteSettings())

export const revalidate = 300
export const dynamic = 'error'

const LogPage = async () => {
    const [page, siteSettings] = await Promise.all([getMessagePage(LOG_FIRST_PAGE), getSiteSettings()])

    return (
        <SiteMain data-page='log'>
            <JsonLdScript graph={buildLogJsonLd(page, LOG_FIRST_PAGE, siteSettings)} />
            <PageBar eyebrow='LOG' title='로그' count={page.totalElements} countUnit={LOG_COUNT_UNIT} />
            <LogProfile siteSettings={siteSettings} />
            <LogBoard page={page} pageNumber={LOG_FIRST_PAGE} authorName={siteSettings.profile.name} />
        </SiteMain>
    )
}

export default LogPage
